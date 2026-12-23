import { PREVIEW_PROTOCOL, isPreviewHostMessage } from '@fex-design/docs-shared/preview-protocol'
import type { ApiValue } from '@fex-design/docs-shared/model'
import { LitElement } from 'lit'
import { observeRuntimeHeight } from '../../runtime-resize'
import { defineShadowComponents } from '@fex-design/lit/shadow'
import './styles.css'

const query = new URLSearchParams(location.search)
const path = location.pathname.split('/').filter(Boolean)
const initialLayer = query.get('layer') ?? path.at(-3) ?? 'ui'
const initialComponent = query.get('component') ?? path.at(-2) ?? ''
const initialDemo = query.get('demo') ?? path.at(-1) ?? ''
const embedded = query.get('embed') === 'true'
const mode = query.get('mode') === 'shadow' ? 'shadow' : 'light'

// 应用级锁定渲染模式。样式分两层自动接入：static styles（包内预编译）
// 由 Lit 在 shadow 模式下 adopt；用户覆盖层从本页全局 CSS 精确过滤。
if (mode === 'shadow') defineShadowComponents()

function applyTheme(theme?: string) {
  if (typeof document === 'undefined') return
  const current = theme === 'light' ? 'light' : 'dark'
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(current)
  root.setAttribute('data-theme', current)
  root.style.colorScheme = current
}

const initialTheme =
  query.get('theme') ?? (document.documentElement.classList.contains('light') ? 'light' : 'dark')
applyTheme(initialTheme)

const exampleLoaders = import.meta.glob([
  '../../../../packages/@fex-design/components/lit/src/primitive/*/examples/*.ts',
  '../../../../packages/@fex-design/components/lit/src/ui/*/examples/*.ts',
]) as Record<string, () => Promise<Record<string, unknown>>>

const appRoot = document.getElementById('root')!
// Match every other preview app: the example sits inside a padded, centered runtime so
// spacing is identical across frameworks (and between Light/Shadow panels).
const runtime = document.createElement('div')
runtime.className = `runtime box-border grid place-items-center p-8 ${embedded ? '' : 'min-h-screen'}`
if (embedded) runtime.dataset.embed = 'true'
appRoot.append(runtime)
let mounted: LitElement | null = null
let resizeObserverDisposer: (() => void) | null = null

function findLoader(layer: string, component: string, demo: string) {
  const target = `${layer}/${component}/examples/${demo}.ts`
  const key = Object.keys(exampleLoaders).find((candidate) =>
    candidate.replaceAll('\\', '/').includes(target),
  )
  return key ? exampleLoaders[key] : undefined
}

function send(type: string, payload = {}) {
  parent.postMessage({ protocol: PREVIEW_PROTOCOL, type, framework: 'lit', ...payload }, '*')
}

function showMessage(message: string) {
  runtime.replaceChildren()
  mounted = null
  const note = document.createElement('p')
  note.textContent = message
  runtime.append(note)
}

async function loadExample(layer: string, component: string, demo: string) {
  const loader = findLoader(layer, component, demo)
  if (!loader) return undefined
  const mod = await loader()
  return Object.values(mod).find(
    (value) => typeof value === 'function' && (value as new () => unknown).prototype instanceof LitElement,
  ) as (new () => LitElement) | undefined
}

async function render(layer: string, component: string, demo: string) {
  const example = await loadExample(layer, component, demo)
  if (!example) {
    showMessage(`未找到示例：${layer}/${component}/${demo}`)
    return
  }
  mounted?.remove()
  mounted = new example()
  runtime.replaceChildren(mounted)
}

function applyCurrent() {
  render(initialLayer, initialComponent, initialDemo)
}

addEventListener('message', (event) => {
  if (!isPreviewHostMessage(event.data)) return
  if ('theme' in event.data && event.data.theme) applyTheme(event.data.theme)
  if (event.data.type === 'render') {
    if (event.data.props) {
      const props: Record<string, ApiValue> = event.data.props
      if (mounted) {
        for (const [name, value] of Object.entries(props)) {
          if (name in mounted) (mounted as unknown as Record<string, unknown>)[name] = value
        }
      }
    }
    if (event.data.component && event.data.demo) {
      const layer = event.data.layer ?? 'ui'
      if (layer !== initialLayer || event.data.component !== initialComponent || event.data.demo !== initialDemo) {
        render(layer, event.data.component, event.data.demo)
      }
    }
  }
})

send('ready')
applyCurrent()

resizeObserverDisposer = observeRuntimeHeight(runtime, (height) => send('resize', { height }))

// The example glob invalidates this entry when a scene is added or removed.
// Remount from scratch when Vite hot-replaces the runtime.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    resizeObserverDisposer?.()
    mounted?.remove()
  })
}
