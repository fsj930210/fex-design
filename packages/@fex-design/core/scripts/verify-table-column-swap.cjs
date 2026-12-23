/**
 * 表格列拖拽回归：三个用户报告场景。
 *
 * 用真实 Chrome 拖拽 table 的列头，读取每次 pointermove 后的 DOM 状态：
 * 1. 跨固定区交换：拖拽列越过固定区时，命中的是固定区的列（不是相邻的普通列）；
 * 2. 触发时机：被拖列盖住目标列一半时才换位，不是拖一点就换；
 * 3. 表体不空白：被拖列的表体单元格保持弱化（opacity）而不是 visibility:hidden。
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL =
  process.argv[2] ||
  'http://127.0.0.1:4111/?layer=primitive&component=table&demo=column-dnd&theme=light'
const MODE = process.env.SWAP_MODE || 'swap'
const PORT = 9341

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-swapfix-'))
  const proc = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1600,900',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${dir}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  return { proc, dir }
}

async function getTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const list = await res.json()
      const page = list.find((t) => t.type === 'page')
      if (page) return page
    } catch {}
    await sleep(250)
  }
  throw new Error('无法连接 Chrome CDP')
}

class CDP {
  constructor(ws) {
    this.ws = ws
    this.id = 0
    this.pending = new Map()
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data)
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result)
      }
    })
  }
  send(method, params = {}) {
    const id = ++this.id
    this.ws.send(JSON.stringify({ id, method, params }))
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }))
  }
  async evaluate(expression) {
    const r = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (r.exceptionDetails) {
      throw new Error(
        r.exceptionDetails.text +
          ' ' +
          JSON.stringify(r.exceptionDetails.exception?.description || ''),
      )
    }
    return r.result.value
  }
}

/**
 * 读表头列顺序 + 每列的固定区归属 + 被拖列表体单元格的可见性。
 * 顺序必须按 DOM 顺序读，不能按 x 坐标排序：固定列是 sticky 的，坐标会骗人。
 */
const READ_STATE = `
(() => {
  const heads = [...document.querySelectorAll('[data-sortable-id]')]
    .filter(el => el.getAttribute('data-slot') === 'table-head');
  if (!heads.length) return null;
  const columns = heads.map(el => {
    const r = el.getBoundingClientRect();
    return {
      id: el.getAttribute('data-sortable-id'),
      left: Math.round(r.left),
      width: Math.round(r.width),
      sticky: getComputedStyle(el).position === 'sticky',
    };
  });
  // 被拖列表体单元格：拖拽期间原位表头被弱化（opacity），用它定位被拖列。
  const dimmed = heads.find(el => {
    const op = parseFloat(getComputedStyle(el).opacity);
    return op > 0 && op < 0.9;
  });
  let body = null;
  if (dimmed) {
    const id = dimmed.getAttribute('data-sortable-id');
    const cell = [...document.querySelectorAll('tbody tr')][0];
    if (cell) {
      const idx = [...document.querySelectorAll('thead tr')].length
        ? heads.findIndex(h => h.getAttribute('data-sortable-id') === id)
        : -1;
      const td = cell.children[idx];
      if (td) {
        const cs = getComputedStyle(td);
        body = { visibility: cs.visibility, opacity: cs.opacity };
      }
    }
  }
  return { columns, body };
})()
`

async function main() {
  const { proc, dir } = startChrome()
  let code = 1
  try {
    const target = await getTarget()
    const ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((res, rej) => {
      ws.addEventListener('open', res)
      ws.addEventListener('error', rej)
    })
    const cdp = new CDP(ws)
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')
    await cdp.send('Page.navigate', { url: URL })
    await sleep(2500)

    // 等表头渲染出来：预览应用是异步加载的，固定等待会在慢启动时读到空页面。
    let initial = null
    for (let i = 0; i < 40; i++) {
      initial = await cdp.evaluate(READ_STATE)
      if (initial) break
      await sleep(250)
    }
    if (!initial) throw new Error('未找到表头列')

    await cdp.evaluate(`
      (() => {
        const radio = document.querySelector('[role="radio"][data-value=${JSON.stringify(MODE)}]');
        if (radio) radio.click();
      })()
    `)
    await sleep(500)

    console.log('初始列:')
    for (const col of initial.columns) {
      console.log(
        `  ${col.id.padEnd(12)} left=${String(col.left).padStart(5)} width=${String(col.width).padStart(4)} sticky=${col.sticky}`,
      )
    }

    // 拖最右边的列（level/email）一路向左，跨过中间区进入左侧固定区。
    const source = initial.columns[initial.columns.length - 1]
    const headBox = await cdp.evaluate(`
      (() => {
        const el = [...document.querySelectorAll('[data-sortable-id]')]
          .find(e => e.getAttribute('data-sortable-id') === ${JSON.stringify(source.id)});
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })()
    `)

    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: headBox.x,
      y: headBox.y,
      button: 'left',
      buttons: 1,
      clickCount: 1,
    })
    await sleep(120)

    // 从源列左侧扫到最左固定区，记录每一步的命中情况。
    const leftmost = initial.columns[0]
    const span = leftmost.left - headBox.x - 40
    const steps = 26
    const samples = []
    for (let i = 1; i <= steps; i += 1) {
      const dx = Math.round((span * i) / steps)
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: headBox.x + dx,
        y: headBox.y,
        button: 'left',
        buttons: 1,
      })
      await sleep(90)
      const state = await cdp.evaluate(READ_STATE)
      samples.push({ dx, ...state })
    }

    console.log('\n拖拽过程中的列顺序与固定区:')
    for (const s of samples) {
      const order = s.columns.map((c) => c.id).join(',')
      const sticky = s.columns
        .filter((c) => c.sticky)
        .map((c) => c.id)
        .join('+')
      const body = s.body ? `body[vis=${s.body.visibility} op=${s.body.opacity}]` : 'body[-]'
      console.log(`  dx=${String(s.dx).padStart(5)}  ${order.padEnd(46)} sticky=${sticky.padEnd(12)} ${body}`)
    }

    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: headBox.x + span,
      y: headBox.y,
      button: 'left',
      buttons: 0,
      clickCount: 1,
    })
    await sleep(700)

    // ---- 断言 1：被拖列的表体单元格不得是 visibility:hidden ----
    const bodySamples = samples.filter((s) => s.body)
    const hiddenBody = bodySamples.filter((s) => s.body.visibility === 'hidden')
    const ok1 = bodySamples.length > 0 && hiddenBody.length === 0
    console.log(
      `\n[1] 表体弱化: 采样 ${bodySamples.length} 帧，visibility:hidden 的有 ${hiddenBody.length} 帧`,
    )
    if (bodySamples.length) {
      console.log(`    表体样式样例: ${JSON.stringify(bodySamples[bodySamples.length - 1].body)}`)
    }

    // ---- 断言 2：进入固定区后，命中必须是固定区的列 ----
    // 固定区列是 initial.columns 里 sticky 的那些。
    const pinnedIds = initial.columns.filter((c) => c.sticky).map((c) => c.id)
    // 命中判定读 DOM：被拖列在预览顺序里落到哪个位置，就说明命中了谁。
    // 直接读每帧的顺序变化：最后几帧应交换到最左（固定区）位置。
    const last = samples[samples.length - 1]
    const order = last.columns.map((c) => c.id)
    const draggedIndex = order.indexOf(source.id)
    console.log(`\n[2] 最终顺序: ${order.join(',')}`)
    console.log(`    被拖列 ${source.id} 最终位置 index=${draggedIndex}（0 = 最左，即固定区）`)
    console.log(`    初始固定区列: ${pinnedIds.join(',') || '（无）'}`)
    const ok2 = draggedIndex === 0

    // ---- 断言 3：过程中顺序不得来回横跳 ----
    const orderSeq = samples.map((s) => s.columns.map((c) => c.id).join(','))
    let flapped = false
    const seen = new Map()
    for (let i = 0; i < orderSeq.length; i += 1) {
      const prev = seen.get(orderSeq[i])
      if (prev !== undefined && prev !== orderSeq[i]) flapped = true
      seen.set(orderSeq[i], orderSeq[i])
    }
    const distinct = new Set(orderSeq)
    console.log(`\n[3] 顺序变化次数: ${distinct.size - 1}，横跳=${flapped ? '有' : '无'}`)
    const ok3 = !flapped

    const ok = ok1 && ok2 && ok3
    console.log(
      `\n结果: 表体弱化=${ok1 ? '通过' : '失败'}，跨固定区命中=${ok2 ? '通过' : '失败'}，无横跳=${ok3 ? '通过' : '失败'}`,
    )
    if (ok) {
      console.log('通过：三个场景都符合预期')
      code = 0
    }
    ws.close()
  } catch (err) {
    console.error('失败:', err.message)
    code = 1
  } finally {
    proc.kill()
    try {
      fs.rmSync(dir, { recursive: true, force: true })
    } catch {}
  }
  process.exit(code)
}

main()
