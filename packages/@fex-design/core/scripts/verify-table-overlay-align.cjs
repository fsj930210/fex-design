/**
 * 浮层与原表的对齐回归。
 *
 * 拖拽浮层必须与原表逐列对齐：table-fixed 布局把 colgroup 声明的宽度摊到表格总宽上，
 * 浮层若缺 colgroup 或用了不同的列集合，列边界就整体错位（文字整列对不齐）。
 *
 * 用真实 Chrome 拖表格行，断言：
 * 1. 浮层与原表的每一列 left / width 完全一致；
 * 2. 浮层整体宽度等于原表宽度。
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL =
  process.argv[2] ||
  'http://127.0.0.1:4111/?layer=primitive&component=table&demo=row-dnd&theme=light'
const PORT = 9351
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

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

const READ = `
(() => {
  const rect = (el) => {
    const r = el.getBoundingClientRect()
    return { left: Math.round(r.left), width: Math.round(r.width) }
  }
  const table = document.querySelector('table[data-slot="table"]')
  const overlay = document.querySelector('[data-slot="table-row-drag-overlay"]')
  if (!table || !overlay) return null

  // 原表第一行的各列：按 DOM 顺序读，不按 x 排序（固定列是 sticky 的，坐标会骗人）。
  const sourceRow = table.querySelector('tbody tr')
  const sourceCells = [...sourceRow.querySelectorAll('td')].map((td) => ({
    ...rect(td),
    text: (td.textContent || '').trim().slice(0, 16),
  }))

  const overlayTable = overlay.querySelector('table')
  const overlayCells = [...overlay.querySelectorAll('td')].map((td) => ({
    ...rect(td),
    text: (td.textContent || '').trim().slice(0, 16),
  }))

  return {
    sourceTable: rect(table),
    sourceCells,
    overlayBox: rect(overlay),
    overlayTable: overlayTable ? rect(overlayTable) : null,
    overlayCells,
    sourceCols: table.querySelectorAll('colgroup col').length,
    overlayCols: overlayTable ? overlayTable.querySelectorAll('colgroup col').length : 0,
  }
})()
`

async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdx-align-'))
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
    await cdp.send('Page.navigate', { url: URL })

    const ready = await waitFor(async () =>
      cdp.evaluate(`!!document.querySelector('table[data-slot="table"] tbody tr')`),
    )
    if (!ready) throw new Error('表格未渲染')
    await sleep(500)

    // 抓住 p-01-a（Margaret Hamilton），往下拖 30px 触发浮层。
    const grab = await cdp.evaluate(`
      (() => {
        const tr = document.querySelector('tbody tr[data-sortable-id="p-01-a"]')
        if (!tr) return null
        const r = tr.getBoundingClientRect()
        return { x: Math.round(r.left + 60), y: Math.round(r.top + r.height / 2) }
      })()
    `)
    if (!grab) throw new Error('未找到 p-01-a 行')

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
      x: grab.x,
      y: grab.y + 30,
      button: 'left',
      buttons: 1,
    })
    await sleep(500)

    const state = await cdp.evaluate(READ)
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: grab.x,
      y: grab.y + 30,
      button: 'left',
      buttons: 0,
    })

    if (!state) throw new Error('拖拽中未读到浮层')

    console.log('原表列数(colgroup):', state.sourceCols)
    console.log('浮层列数(colgroup):', state.overlayCols)
    console.log('原表宽度:', state.sourceTable.width, ' 浮层宽度:', state.overlayTable.width)
    console.log('\n原表各列:')
    state.sourceCells.forEach((c, i) =>
      console.log(`  [${i}] ${c.text.padEnd(16)} left=${c.left} width=${c.width}`),
    )
    console.log('浮层各列:')
    state.overlayCells.forEach((c, i) =>
      console.log(`  [${i}] ${c.text.padEnd(16)} left=${c.left} width=${c.width}`),
    )

    // 浮层跟手移动，所以比较「相对浮层左边界」的列偏移，与原表「相对表格左边界」的列偏移。
    const sourceOrigin = state.sourceTable.left
    const overlayOrigin = state.overlayTable.left
    const problems = []

    if (state.sourceCells.length !== state.overlayCells.length) {
      problems.push(
        `列数不一致：原表 ${state.sourceCells.length} 列，浮层 ${state.overlayCells.length} 列`,
      )
    }
    if (state.sourceCols !== state.overlayCols) {
      problems.push(`colgroup 数量不一致：原表 ${state.sourceCols}，浮层 ${state.overlayCols}`)
    }
    if (Math.abs(state.sourceTable.width - state.overlayTable.width) > 1) {
      problems.push(
        `表格宽度不一致：原表 ${state.sourceTable.width}，浮层 ${state.overlayTable.width}`,
      )
    }

    state.sourceCells.forEach((cell, i) => {
      const over = state.overlayCells[i]
      if (!over) return
      const sourceOffset = cell.left - sourceOrigin
      const overlayOffset = over.left - overlayOrigin
      if (Math.abs(sourceOffset - overlayOffset) > 1) {
        problems.push(
          `第 ${i} 列（${cell.text}）左边界错位：原表偏移 ${sourceOffset}px，浮层偏移 ${overlayOffset}px`,
        )
      }
      if (Math.abs(cell.width - over.width) > 1) {
        problems.push(
          `第 ${i} 列（${cell.text}）宽度不一致：原表 ${cell.width}px，浮层 ${over.width}px`,
        )
      }
    })

    if (problems.length === 0) {
      console.log('\n通过：浮层与原表逐列对齐')
      code = 0
    } else {
      console.log('\n失败：')
      problems.forEach((p) => console.log('  -', p))
    }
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
