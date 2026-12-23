/**
 * 落点被拒时的预览回退验证。
 *
 * 场景：勾选「限制跨越固定区」，把中间区的列拖进左侧固定区。
 * canDrop 会拒绝跨区落点，此时预览必须回到已提交顺序，
 * 而不是停在上一帧那个已经失效的落点上（用户看到的是「跟别的列换了」）。
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL =
  process.argv[2] ||
  'http://127.0.0.1:4111/?layer=primitive&component=table&demo=column-dnd&theme=light'
const PORT = 9343
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-reject-'))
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

const READ_ORDER = `
(() => {
  const heads = [...document.querySelectorAll('[data-sortable-id]')]
    .filter(el => el.getAttribute('data-slot') === 'table-head');
  const order = heads.map(el => el.getAttribute('data-sortable-id'));
  const message = document.querySelector('p.text-muted-foreground');
  return { order, message: message ? message.textContent : '' };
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
      initial = await cdp.evaluate(READ_ORDER)
      if (initial && initial.order.length) break
      await sleep(250)
    }
    if (!initial || !initial.order.length) throw new Error('未找到表头列')

    // 勾选「限制跨越固定区」：跨区落点会被 canDrop 拒绝。
    const checked = await cdp.evaluate(`
      (() => {
        const input = [...document.querySelectorAll('input[type="checkbox"]')][0];
        if (!input) return null;
        if (!input.checked) input.click();
        return input.checked;
      })()
    `)
    await sleep(400)
    console.log('「限制跨越固定区」已勾选:', checked)

    console.log('初始顺序:', initial.order.join(','))

    // 拖 email（中间区）一路向左，进入左侧固定区。
    const source = initial.order.indexOf('email')
    const headBox = await cdp.evaluate(`
      (() => {
        const el = [...document.querySelectorAll('[data-sortable-id]')]
          .find(e => e.getAttribute('data-sortable-id') === 'email');
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2),
                 left: Math.round(r.left) };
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

    const steps = []
    // 向左拖（dx 为负）进入左侧固定区：跨区落点会被 canDrop 拒绝。
    const span = -1100
    for (let i = 1; i <= 22; i += 1) {
      const dx = Math.round((span * i) / 22)
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: headBox.x + dx,
        y: headBox.y,
        button: 'left',
        buttons: 1,
      })
      await sleep(90)
      const state = await cdp.evaluate(READ_ORDER)
      steps.push({ dx, ...state })
    }

    console.log('\n拖拽过程中的顺序:')
    for (const s of steps) {
      const changed = s.order.join(',') !== initial.order.join(',')
      console.log(
        `  dx=${String(s.dx).padStart(5)}  ${s.order.join(',').padEnd(46)} ${changed ? '≠ 初始' : '= 初始'}`,
      )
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

    const final = await cdp.evaluate(READ_ORDER)
    console.log('\n松手后顺序:', final.order.join(','))
    console.log('松手后提示:', final.message)

    // 断言：拖入左侧固定区（被 canDrop 拒绝）后，预览必须回到已提交顺序，
    // 而不是停在上一帧那个已经失效的落点上。
    // 中间区内的合法重排不受限制，顺序变化是预期的。
    const rejectedFrames = steps.filter((s) => s.dx <= -650)
    const changedInRejected = rejectedFrames.filter(
      (s) => s.order.join(',') !== initial.order.join(','),
    )
    const ok = rejectedFrames.length > 0 && changedInRejected.length === 0
    console.log(`\n被拒区段（dx ≤ -650）共 ${rejectedFrames.length} 帧`)
    console.log(
      `其中预览仍偏离已提交顺序的帧数 = ${changedInRejected.length}（期望 0）`,
    )
    if (ok) {
      console.log('通过：落点被拒时预览回到已提交顺序，没有停在失效的旧落点上')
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
