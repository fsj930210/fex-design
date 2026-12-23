/**
 * 滚动到页面指定文本处并截图，用于人工核对文档渲染。
 * 用法: node scripts/shot.cjs <url> <锚点文本> <输出路径> [padding]
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL = process.argv[2]
const ANCHOR = process.argv[3] ?? '模板定制段'
const OUT = process.argv[4] ?? 'C:\\Users\\Administrator\\AppData\\Local\\Temp\\shot.png'
const PORT = 9350

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-shot-'))
  const proc = spawn(
    CHROME,
    [
      '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      '--window-size=780,1500', `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`,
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
      const page = (await res.json()).find((t) => t.type === 'page')
      if (page) return page
    } catch {}
    await sleep(250)
  }
  throw new Error('无法连接 CDP')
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
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    return r.result?.value
  }
}

async function main() {
  const { proc, dir } = startChrome()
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
    await sleep(5000)

    const y = await cdp.evaluate(`
      (() => {
        const nodes = [...document.querySelectorAll('*')].filter(n => n.children.length === 0 && n.textContent.trim() === ${JSON.stringify(ANCHOR)});
        if (!nodes.length) return -1;
        return nodes[0].getBoundingClientRect().top + window.scrollY - 40;
      })()
    `)
    if (y < 0) {
      console.log('未找到锚点:', ANCHOR)
    } else {
      await cdp.evaluate(`window.scrollTo(0, ${y})`)
      await sleep(600)
    }
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(OUT, Buffer.from(shot.data, 'base64'))
    console.log('saved', OUT)
    ws.close()
  } finally {
    proc.kill()
    try { fs.rmSync(dir, { recursive: true, force: true }) } catch {}
  }
}

main()
