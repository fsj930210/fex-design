/**
 * 跨容器拖拽验证：把 A 列的条目拖到 B 列，走跨容器插入路径。
 *
 * 与 verify-sortable-drag.cjs 的区别：这里断言的是「条目进入了目标列」，
 * 而不是单列内的相对顺序。
 */
const { spawn } = require('node:child_process')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL =
  process.argv[2] || 'http://127.0.0.1:4110/?layer=primitive&component=sortable&demo=multi-container'
const PORT = 9334

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-mc-'))
  const proc = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1200,700',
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
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text)
    return r.result.value
  }
}

/** 按容器分组读出条目 */
const READ_GROUPS = `
(() => {
  const groups = {};
  document.querySelectorAll('[data-sortable-container-id]').forEach(el => {
    const cid = el.getAttribute('data-sortable-container-id');
    const r = el.getBoundingClientRect();
    (groups[cid] = groups[cid] || []).push({
      id: el.getAttribute('data-sortable-id'),
      text: (el.querySelector('span')||{}).textContent?.trim() || '',
      top: r.top, left: r.left, h: r.height,
    });
  });
  const regions = [...document.querySelectorAll('[data-sortable-container]')].map(el => {
    const r = el.getBoundingClientRect();
    return { id: el.getAttribute('data-sortable-container'), left: r.left, top: r.top, h: r.height };
  });
  return { groups, regions };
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

    const before = await cdp.evaluate(READ_GROUPS)
    const cids = Object.keys(before.groups)
    console.log('容器:', cids.join(', '))
    for (const c of cids) {
      console.log(`  ${c}:`, before.groups[c].map((i) => i.text).join(' | ') || '(空)')
    }
    if (cids.length < 2) throw new Error('需要至少两个容器')

    const srcContainer = cids.find((c) => before.groups[c].length > 0)
    const dstContainer = cids.find((c) => c !== srcContainer)
    const src = before.groups[srcContainer][0]
    const region = before.regions.find((r) => r.id === dstContainer)
    if (!region) throw new Error('未找到目标容器区域')

    const from = { x: Math.round(src.left + 40), y: Math.round(src.top + src.h / 2) }
    const to = { x: Math.round(region.left + 60), y: Math.round(region.top + region.h / 2) }
    console.log(`\n拖拽 "${src.text}" 从 ${srcContainer} → ${dstContainer}`)

    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mousePressed', x: from.x, y: from.y, button: 'left', buttons: 1, clickCount: 1,
    })
    for (let i = 1; i <= 16; i++) {
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: Math.round(from.x + ((to.x - from.x) * i) / 16),
        y: Math.round(from.y + ((to.y - from.y) * i) / 16),
        button: 'left',
        buttons: 1,
      })
      await sleep(60)
    }
    await sleep(250)
    await cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased', x: to.x, y: to.y, button: 'left', buttons: 0, clickCount: 1,
    })
    await sleep(700)

    const after = await cdp.evaluate(READ_GROUPS)
    console.log('\n拖拽后:')
    for (const c of cids) {
      console.log(`  ${c}:`, after.groups[c].map((i) => i.text).join(' | ') || '(空)')
    }

    const moved = after.groups[dstContainer]?.some((i) => i.text === src.text)
    const left = !after.groups[srcContainer]?.some((i) => i.text === src.text)
    if (moved && left) {
      console.log('\n结果: 条目已跨容器移动，插入定位生效')
      code = 0
    } else {
      console.log('\n结果: 跨容器移动未生效')
      code = 1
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
