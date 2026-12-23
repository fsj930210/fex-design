/**
 * 列拖拽 / 分组拖拽浮层的对齐回归。
 *
 * 与行浮层同一件事：浮层内层表格必须带 colgroup，且列集合与原表对应列一致，
 * 否则 table-fixed 会把列宽均分，浮层里的文字整列对不齐。
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9352
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const CASES = [
  {
    name: '列拖拽浮层',
    url: 'http://127.0.0.1:4111/?layer=primitive&component=table&demo=column-dnd&theme=light',
    overlay: '[data-slot="table-column-drag-overlay"]',
    grab: `
      (() => {
        const th = document.querySelector('th[data-sortable-id="status"]')
        if (!th) return null
        const r = th.getBoundingClientRect()
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }
      })()
    `,
    // 原表里被拖列的表头单元格
    sourceCell: `
      (() => {
        const th = document.querySelector('th[data-sortable-id="status"]')
        const r = th.getBoundingClientRect()
        return {
          left: Math.round(r.left),
          width: Math.round(r.width),
          sourceWidths: [Math.round(r.width)],
        }
      })()
    `,
  },
  {
    name: '分组拖拽浮层',
    url: 'http://127.0.0.1:4111/?layer=primitive&component=table&demo=group-dnd&theme=light',
    overlay: '[data-slot="table-group-drag-overlay"]',
    grab: `
      (() => {
        const th = document.querySelector('th[data-sortable-id="identity"]')
        if (!th) return null
        const r = th.getBoundingClientRect()
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }
      })()
    `,
    // 分组表头横跨 name + department 两列，浮层总宽应等于这两列之和
    sourceCell: `
      (() => {
        const th = document.querySelector('th[data-sortable-id="identity"]')
        const r = th.getBoundingClientRect()
        // 组内两列的真实宽度：取表体第一行里 name / department 两个单元格。
        const table = document.querySelector('table[data-slot="table"]')
        const row = table.querySelector('tbody tr')
        const cells = [...row.querySelectorAll('td')]
        return {
          left: Math.round(r.left),
          width: Math.round(r.width),
          sourceWidths: cells.slice(0, 2).map((td) => Math.round(td.getBoundingClientRect().width)),
        }
      })()
    `,
  },
]

function get(p) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: PORT, path: p }, (res) => {
      let d = ''
      res.on('data', (c) => (d += c))
      res.on('end', () => resolve(d))
    }).on('error', reject)
  })
}

async function waitFor(fn, timeout = 20000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try {
      const v = await fn()
      if (v) return v
    } catch {}
    await sleep(200)
  }
  return null
}

class CDP {
  constructor(ws) {
    this.ws = ws
    this.id = 0
    this.pending = new Map()
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data)
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id)
        this.pending.delete(m.id)
        m.error ? reject(new Error(m.error.message)) : resolve(m.result)
      }
    })
  }
  send(method, params = {}) {
    const id = ++this.id
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description)
    return res.result.value
  }
}

async function runCase(cdp, testCase) {
  await cdp.send('Page.navigate', { url: testCase.url })
  const ready = await waitFor(async () =>
    cdp.evaluate(
      `!!document.querySelector('table[data-slot="table"] thead th[data-sortable-id]')`,
    ),
  )
  if (!ready) throw new Error(`${testCase.name}：表格未渲染`)
  await sleep(800)

  const grab = await cdp.evaluate(testCase.grab)
  if (!grab) throw new Error(`${testCase.name}：未找到拖拽把手`)

  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: grab.x,
    y: grab.y,
    button: 'left',
    buttons: 1,
    clickCount: 1,
  })
  await sleep(150)
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: grab.x + 40,
    y: grab.y,
    button: 'left',
    buttons: 1,
  })
  await sleep(500)

  const state = await cdp.evaluate(`
    (() => {
      const overlay = document.querySelector('${testCase.overlay}')
      if (!overlay) return null
      const table = overlay.querySelector('table')
      const r = table.getBoundingClientRect()
      // 浮层内各列的宽度：表头那一行的 th 就是各列的边界。
      const headerCells = [...overlay.querySelectorAll('thead tr:last-child th')].map((el) => {
        const cr = el.getBoundingClientRect()
        return { left: Math.round(cr.left), width: Math.round(cr.width) }
      })
      return {
        tableLeft: Math.round(r.left),
        tableWidth: Math.round(r.width),
        cols: table.querySelectorAll('colgroup col').length,
        widths: headerCells.map((c) => c.width),
        cells: [...overlay.querySelectorAll('th, td')].map((el) => {
          const cr = el.getBoundingClientRect()
          return { left: Math.round(cr.left), width: Math.round(cr.width) }
        }),
      }
    })()
  `)

  const source = await cdp.evaluate(testCase.sourceCell)
  if (!source || !source.sourceWidths) {
    throw new Error(`${testCase.name}：未能读到原表列宽`)
  }

  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: grab.x + 40,
    y: grab.y,
    button: 'left',
    buttons: 0,
  })

  if (!state) throw new Error(`${testCase.name}：拖拽中未读到浮层`)

  const problems = []
  // 浮层跟手移动，所以比较的是「相对各自容器左边界」的列偏移与宽度。
  const overlayFirst = state.cells[0]
  const overlayOffset = overlayFirst.left - state.tableLeft
  if (Math.abs(overlayOffset) > 1) {
    problems.push(`浮层首列未贴齐浮层左边界：偏移 ${overlayOffset}px`)
  }
  // 浮层总宽必须等于原表对应区域宽度（列浮层=该列宽，块浮层=该块各列之和）。
  if (Math.abs(source.width - state.tableWidth) > 1) {
    problems.push(`浮层总宽 ${state.tableWidth}px，原表对应区域 ${source.width}px`)
  }
  if (state.cols === 0) {
    problems.push('浮层缺少 colgroup（列宽会被均分）')
  }
  // 浮层内每一列的宽度必须与原表对应列一致。
  source.sourceWidths.forEach((expected, i) => {
    const actual = state.widths[i]
    if (actual === undefined) return
    if (Math.abs(expected - actual) > 1) {
      problems.push(`第 ${i} 列宽度不一致：原表 ${expected}px，浮层 ${actual}px`)
    }
  })
  console.log(`\n=== ${testCase.name} ===`)
  console.log(`原表区域: left=${source.left} width=${source.width}`)
  console.log(
    `浮层表格: left=${state.tableLeft} width=${state.tableWidth} colgroup=${state.cols}`,
  )
  console.log(
    `浮层各列: ${state.cells.map((c) => `${c.left - state.tableLeft}+${c.width}`).join(', ')}`,
  )
  if (problems.length === 0) {
    console.log('通过：与原表对齐')
    return true
  }
  console.log('失败：')
  problems.forEach((p) => console.log('  -', p))
  return false
}

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdx-align2-'))
  const chrome = spawn(CHROME, [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${dir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1600,900',
    'about:blank',
  ])
  chrome.stderr.on('data', () => {})

  let code = 1
  try {
    const target = await waitFor(async () => {
      const list = JSON.parse(await get('/json/list'))
      return list.find((t) => t.type === 'page')
    })
    if (!target) throw new Error('CDP 未就绪')

    const ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((res, rej) => {
      ws.addEventListener('open', res)
      ws.addEventListener('error', rej)
    })
    const cdp = new CDP(ws)
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')

    let allOk = true
    for (const testCase of CASES) {
      try {
        if (!(await runCase(cdp, testCase))) allOk = false
      } catch (error) {
        console.log(`\n=== ${testCase.name} ===`)
        console.log('失败:', error.message)
        allOk = false
      }
    }
    code = allOk ? 0 : 1
  } catch (error) {
    console.error('失败:', error.message)
  } finally {
    try {
      fs.rmSync(dir, { recursive: true, force: true })
    } catch {}
  }
  process.exit(code)
}

main()
