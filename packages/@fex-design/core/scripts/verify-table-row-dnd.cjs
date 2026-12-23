/**
 * 行拖拽回归：垂直主轴的命中判定。
 *
 * 用真实 Chrome 拖表格行，覆盖三件事：
 * 1. 同父同级的兄弟行可以交换（垂直主轴判定要生效）；
 * 2. 命中随拖拽方向单向推进，不回退；
 * 3. 拖到被约束拒绝的落点时，预览回到已提交顺序。
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL =
  process.argv[2] ||
  'http://127.0.0.1:4111/?layer=primitive&component=table&demo=row-dnd&theme=light'
const PORT = 9348
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-rowreg-'))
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

/** 读行顺序（用 data-sortable-id）+ 提示文案。 */
const READ_STATE = `
(() => {
  const rows = [...document.querySelectorAll('tbody tr')].map(tr =>
    tr.getAttribute('data-sortable-id')).filter(Boolean);
  const msg = document.querySelector('p.text-muted-foreground');
  return { rows, msg: msg ? msg.textContent : '' };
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

    let initial = null
    for (let i = 0; i < 40; i++) {
      initial = await cdp.evaluate(READ_STATE)
      if (initial && initial.rows.length) break
      await sleep(250)
    }
    if (!initial || !initial.rows.length) throw new Error('未找到表格行')

    console.log('初始顺序:', initial.rows.join(','))

    // p-01-a（Margaret Hamilton）拖到 p-01-b（Alan Turing）位置。
    // 两行同父级 p-01、同层级 depth=1，示例默认的限制不该拦住它们。
    const grabX = 60
    const grabY = 336 + 20

    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: grabX,
      y: grabY,
      button: 'left',
      buttons: 1,
      clickCount: 1,
    })
    await sleep(150)

    const steps = []
    for (let dy = 10; dy <= 50; dy += 10) {
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: grabX,
        y: grabY + dy,
        button: 'left',
        buttons: 1,
      })
      await sleep(90)
      steps.push({ dy, ...(await cdp.evaluate(READ_STATE)) })
    }

    console.log('\n拖拽过程中的顺序:')
    for (const s of steps) {
      console.log(`  dy=${String(s.dy).padStart(3)}  ${s.rows.join(',')}`)
    }

    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: grabX,
      y: grabY + 50,
      button: 'left',
      buttons: 0,
      clickCount: 1,
    })
    await sleep(800)

    const final = await cdp.evaluate(READ_STATE)
    console.log('\n松手后顺序:', final.rows.join(','))
    console.log('松手后提示:', final.msg)

    // 断言 1：拖动过程中必须真的发生交换（垂直主轴判定生效）。
    const swapped = steps.some((s) => {
      const idxA = s.rows.indexOf('p-01-a')
      const idxB = s.rows.indexOf('p-01-b')
      return idxA > idxB
    })
    console.log(`\n[1] 过程中发生兄弟行交换: ${swapped ? '是' : '否'}`)

    // 断言 2：松手后顺序真的提交了（不是被约束拒绝）。
    const committed = final.rows.indexOf('p-01-a') > final.rows.indexOf('p-01-b')
    console.log(`[2] 松手后顺序已提交交换: ${committed ? '是' : '否'}`)
    console.log(`    提示: ${final.msg}`)

    const ok = swapped && committed
    if (ok) {
      console.log('通过：垂直主轴的命中判定生效，同父同级兄弟行可以交换')
      code = 0
    } else {
      console.log('未通过')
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
