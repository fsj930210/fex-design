/**
 * 用 Chrome DevTools Protocol 模拟真实拖拽，验证 sortable 排序是否生效。
 *
 * 步骤：启动 headless Chrome → 连 CDP → 打开示例 → 读初始顺序
 *      → 派发 mousePressed / mouseMoved / mouseReleased → 再读顺序比对。
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL = process.argv[2] || 'http://127.0.0.1:4110/?layer=primitive&component=sortable&demo=basic'
const PORT = 9333

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-'))
  const proc = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=900,700',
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
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + JSON.stringify(r.exceptionDetails.exception?.description || ''))
    return r.result.value
  }
}

const READ_ORDER = `
(() => {
  const root = document.querySelector('[data-slot="sortable"]');
  if (!root) return null;
  const items = [...root.querySelectorAll('[data-sortable-id]')];
  return items.map(el => {
    const t = el.querySelector('span');
    const r = el.getBoundingClientRect();
    return { text: t ? t.textContent.trim() : '', top: r.top, left: r.left, h: r.height };
  });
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
    await sleep(3500)

    const before = await cdp.evaluate(READ_ORDER)
    if (!before || before.length < 2) throw new Error('未找到 sortable 条目：' + JSON.stringify(before))
    console.log('初始顺序 :', before.map((i) => i.text).join(' | '))

    // 拖第 1 项到第 3 项的位置
    const src = before[0]
    const dst = before[2]
    const from = { x: Math.round(src.left + 40), y: Math.round(src.top + src.h / 2) }
    const to = { x: Math.round(dst.left + 40), y: Math.round(dst.top + dst.h / 2) }

    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed', x: from.x, y: from.y, button: 'left', buttons: 1, clickCount: 1,
    })
    // 分步移动，触发 pointer 事件与中间态计算
    for (let i = 1; i <= 12; i++) {
      const x = Math.round(from.x + ((to.x - from.x) * i) / 12)
      const y = Math.round(from.y + ((to.y - from.y) * i) / 12)
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 })
      await sleep(60)
    }
    await sleep(200)
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased', x: to.x, y: to.y, button: 'left', buttons: 0, clickCount: 1,
    })
    await sleep(600)

    const after = await cdp.evaluate(READ_ORDER)
    console.log('拖拽后顺序:', after.map((i) => i.text).join(' | '))

    const b = before.map((i) => i.text).join('|')
    const a = after.map((i) => i.text).join('|')
    if (b === a) {
      console.log('结果: 顺序未变化（拖拽未生效）')
      code = 1
    } else {
      console.log('结果: 顺序已变化，拖拽排序生效')
      code = 0
    }
    ws.close()
  } catch (err) {
    console.error('失败:', err.message)
    code = 1
  } finally {
    proc.kill()
    try { fs.rmSync(dir, { recursive: true, force: true }) } catch {}
  }
  process.exit(code)
}

main()
