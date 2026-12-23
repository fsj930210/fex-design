import type { ExampleScene } from '../../shared/src/example-order'
import {
  createEffect,
  createMemo,
  createResource,
  createSignal,
  For,
  onCleanup,
  onMount,
  Show,
} from 'solid-js'
import { PREVIEW_PROTOCOL } from '@fex-design/docs-shared/preview-protocol'
import { Card } from '@fex-design/solid/ui/card'
import { Spinner } from '@fex-design/solid/primitive/spinner'
import { CodeEditor } from './code-editor'
import type { Framework, PreviewRuntimeMessage } from './types'

const getCurrentTheme = (): 'light' | 'dark' => {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

const developmentOrigins: Record<Framework, string> = {
  angular: 'http://127.0.0.1:4110',
  react: 'http://127.0.0.1:4111',
  solid: 'http://127.0.0.1:4112',
  svelte: 'http://127.0.0.1:4113',
  vue: 'http://127.0.0.1:4114',
  lit: 'http://127.0.0.1:4115',
}

type DemoMode = 'light' | 'shadow'

const MINIMUM_PREVIEW_HEIGHT = 240

type DemoLayer = 'primitive' | 'ui'

type SourceFile = { name: string; source: string; language: string }
type SourcePayload = { source: string; files?: SourceFile[] }
export function DemoCard(props: {
  scene: ExampleScene & { group?: string }
  framework: Framework
  layer: DemoLayer
  slug: string
  layers: readonly DemoLayer[]
}) {
  const hasBothLayers = () => props.layers.includes('ui') && props.layers.includes('primitive')
  // Lit 的每个示例固定展示两份：Light DOM 与 Shadow DOM，不做运行时切换。
  const isLit = () => props.framework === 'lit'
  const panels = () => {
    const layers = hasBothLayers() ? (['ui', 'primitive'] as const) : [props.layers[0] || props.layer]
    if (!isLit()) return layers.map((layer) => ({ layer, mode: 'light' as DemoMode }))
    return layers.flatMap((layer) => [
      { layer, mode: 'light' as DemoMode },
      { layer, mode: 'shadow' as DemoMode },
    ])
  }
  const minimumHeight = () => props.scene.height ?? MINIMUM_PREVIEW_HEIGHT
  // Preview iframes report their own content height. Without sharing it, one panel can show a
  // tall preview while its side-by-side source panel only uses the smaller preview's height.
  const [panelHeights, setPanelHeights] = createSignal<Record<string, number>>({})
  const panelHeight = createMemo(() =>
    Math.max(minimumHeight(), ...Object.values(panelHeights()).filter(Number.isFinite)),
  )
  const panelKey = (panel: { layer: DemoLayer; mode: DemoMode }) => `${panel.layer}:${panel.mode}`
  const reportPanelHeight = (key: string, next: number) => {
    setPanelHeights((current) => (current[key] === next ? current : { ...current, [key]: next }))
  }
  createEffect(() => {
    props.framework
    props.slug
    props.scene.id
    setPanelHeights({})
  })

  return (
    <article
      class="mt-9.5"
      id={`example-${props.scene.id}`}
      data-toc-item
      data-toc-title={props.scene.title}
    >
      <div class="flex items-baseline justify-between gap-4">
        <h3 class="m-0 text-lg font-semibold text-foreground">{props.scene.title}</h3>
      </div>
      <p class="mt-1.5 mb-0 leading-relaxed text-muted-foreground text-sm">
        {props.scene.descriptionByFramework?.[props.framework] ?? props.scene.description}
      </p>

      <div class="mt-3.5 grid gap-4 w-full grid-cols-1 lg:grid-cols-2 items-start">
        <For each={panels()}>
          {(panel) => (
            <SingleDemoPanel
              layer={panel.layer}
              scene={props.scene}
              framework={props.framework}
              slug={props.slug}
              mode={panel.mode}
              minimumHeight={minimumHeight()}
              height={panelHeight()}
              onHeightChange={(next) => reportPanelHeight(panelKey(panel), next)}
            />
          )}
        </For>
      </div>
    </article>
  )
}

function SingleDemoPanel(props: {
  layer: DemoLayer
  scene: ExampleScene & { group?: string }
  framework: Framework
  slug: string
  mode: DemoMode
  minimumHeight: number
  height: number
  onHeightChange: (height: number) => void
}) {
  const [tab, setTab] = createSignal<'preview' | 'code'>('preview')
  const [copied, setCopied] = createSignal(false)
  const [activeFile, setActiveFile] = createSignal(0)
  const [measuredHeight, setMeasuredHeight] = createSignal(props.minimumHeight)
  const [ready, setReady] = createSignal(false)
  // Iframes are full preview apps (a dev-server module graph each), and a long page like table has
  // 100+ of them. Mounting lazily is not enough — keep-alive would exhaust the browser
  // (ERR_INSUFFICIENT_RESOURCES), so frames unmount once scrolled far away and remount on return.
  // Module responses are cached by the dev server / HTTP cache, so a remount is cheap.
  const [frameMounted, setFrameMounted] = createSignal(false)
  // The iframe only reads `?theme=` when it loads, so a card that is already mounted keeps its old
  // palette after the site toggles theme. Track the host's theme and push it into the frame instead
  // of reloading it.
  const [theme, setTheme] = createSignal<'light' | 'dark'>(getCurrentTheme())
  let panel!: HTMLDivElement
  let frame!: HTMLIFrameElement
  let codePanel: HTMLDivElement | undefined

  const modeQuery = () => (props.framework === 'lit' ? `&mode=${props.mode}` : '')
  const runtimeUrl = () => {
    const currentTheme = getCurrentTheme()
    const host = typeof window !== 'undefined' ? window.location.hostname : '127.0.0.1'
    if (import.meta.env.DEV) {
      const origin = developmentOrigins[props.framework].replace('127.0.0.1', host)
      return `${origin}/?embed=true&theme=${currentTheme}${modeQuery()}`
    }
    return `${import.meta.env.BASE_URL}previews/${props.framework}/?embed=true&theme=${currentTheme}${modeQuery()}`
  }

  const standaloneHref = () => {
    if (import.meta.env.DEV) {
      return `${developmentOrigins[props.framework]}/examples/${props.framework}/${props.layer}/${props.slug}/${props.scene.id}${modeQuery()}`
    }
    return `${import.meta.env.BASE_URL}previews/${props.framework}/?layer=${props.layer}&component=${props.slug}&demo=${props.scene.id}${modeQuery()}`
  }

  const sendRender = () => {
    if (!frame?.contentWindow) return
    frame.contentWindow.postMessage(
      {
        protocol: PREVIEW_PROTOCOL,
        type: 'render',
        layer: props.layer,
        component: props.slug,
        demo: props.scene.id,
        props: {},
        theme: getCurrentTheme(),
      },
      '*',
    )
  }

  const [source] = createResource(
    () =>
      tab() === 'code'
        ? `${props.framework}:${props.layer}:${props.slug}:${props.scene.id}`
        : undefined,
    async () => {
      const response = await fetch(
        import.meta.env.DEV
          ? `/__example-source?framework=${props.framework}&layer=${props.layer}&component=${props.slug}&example=${props.scene.id}`
          : `${import.meta.env.BASE_URL}example-source/${props.framework}/${props.layer}/${props.slug}/${props.scene.id}.json`,
      )
      if (!response.ok) throw new Error('Example source not found')
      return response.json() as Promise<SourcePayload>
    },
  )

  const sourceFiles = (): SourceFile[] => {
    const payload = source()
    if (!payload) return []
    if (payload.files?.length) return payload.files
    return [{ name: '示例源码', source: payload.source, language: '' }]
  }

  createEffect(() => {
    source()
    setActiveFile(0)
  })

  createEffect(() => {
    activeFile()
    if (codePanel) codePanel.scrollTop = 0
  })

  createEffect(() => {
    props.slug
    props.scene.id
    setMeasuredHeight(props.minimumHeight)
    props.onHeightChange(props.minimumHeight)
    if (ready()) {
      sendRender()
    }
  })

  createEffect(() => {
    const next = theme()
    if (!ready() || !frame?.contentWindow) return
    frame.contentWindow.postMessage(
      { protocol: PREVIEW_PROTOCOL, type: 'theme', theme: next },
      '*',
    )
  })

  onMount(() => {
    // `data-theme` / the `dark` class live on <html>, so watch attributes rather than plumbing a
    // theme prop through every MDX demo.
    const themeObserver = new MutationObserver(() => setTheme(getCurrentTheme()))
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    })
    onCleanup(() => themeObserver.disconnect())

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setFrameMounted(true)
        } else {
          // Far enough outside the viewport: release the iframe (and its preview app) entirely.
          setFrameMounted(false)
          setReady(false)
        }
      },
      // Generous margin on both sides so quick scrolling never remounts a visible frame.
      { rootMargin: '600px 0px' },
    )
    observer.observe(panel)

    const receive = (event: MessageEvent<PreviewRuntimeMessage>) => {
      if (event.source !== frame?.contentWindow || event.data?.protocol !== PREVIEW_PROTOCOL) return
      if (event.data.type === 'ready') {
        setReady(true)
        sendRender()
      }
      if (event.data.type === 'resize') {
        const next = Math.max(props.minimumHeight, Math.ceil(event.data.height))
        setMeasuredHeight(next)
        props.onHeightChange(next)
      }
    }
    addEventListener('message', receive)
    onCleanup(() => {
      observer.disconnect()
      removeEventListener('message', receive)
    })
  })

  const copySource = async () => {
    const active = sourceFiles()[activeFile()] ?? sourceFiles()[0]
    if (!active) return
    await navigator.clipboard.writeText(active.source)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div
      ref={panel}
      class="flex-1 min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm flex flex-col"
    >
      {/* Panel Header */}
      <div class="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2 text-xs">
        <div class="flex items-center gap-1.5">
          <button
            class={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
              tab() === 'preview'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setTab('preview')}
          >
            预览
          </button>
          <button
            class={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
              tab() === 'code'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setTab('code')}
          >
            源码
          </button>
        </div>

        {/* Layer / Mode Badge */}
        <div class="flex items-center gap-2">
          <Show when={props.framework === 'lit'}>
            <span
              class={`rounded px-2 py-0.5 text-[11px] font-semibold border ${
                props.mode === 'shadow'
                  ? 'border-purple-500/30 bg-purple-500/10 text-purple-600 dark:border-purple-400/30 dark:bg-purple-400/10 dark:text-purple-400'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400'
              }`}
            >
              {props.mode === 'shadow' ? 'Shadow DOM' : 'Light DOM'}
            </span>
          </Show>
          <span
            class={`rounded px-2 py-0.5 text-[11px] font-semibold border ${
              props.layer === 'ui'
                ? 'border-blue-500/30 bg-blue-500/10 text-blue-600 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-400'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-400'
            }`}
          >
            {props.layer === 'ui' ? 'UI (开箱即用)' : 'Primitive (解构拼装)'}
          </span>
        </div>

        {/* Actions */}
        <div class="flex items-center gap-1">
          <Show when={tab() === 'code'}>
            <button
              class="grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground"
              aria-label="复制源码"
              onClick={() => void copySource()}
            >
              <Show when={copied()} fallback={<CopyIcon />}>
                <CheckIcon />
              </Show>
            </button>
          </Show>
          <a
            class="grid size-7 place-items-center rounded-md text-muted-foreground no-underline hover:bg-background hover:text-foreground"
            href={standaloneHref()}
            target="_blank"
            rel="noreferrer"
            aria-label="新窗口打开"
          >
            <OpenIcon />
          </a>
        </div>
      </div>

      {/* Panel Content */}
      <div class="flex-1 bg-background">
        <Show
          when={tab() === 'preview'}
          fallback={
            <div class="flex min-h-0 flex-col" style={{ height: `${props.height}px` }}>
              <Show when={sourceFiles().length > 1}>
                <div
                  class="flex min-h-10 items-center gap-1 overflow-x-auto border-b border-border bg-muted/30 px-2 py-1.5"
                  role="tablist"
                  aria-label="源码文件"
                >
                  <For each={sourceFiles()}>
                    {(file, index) => (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeFile() === index()}
                        class={`shrink-0 cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                          activeFile() === index()
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                        onClick={() => setActiveFile(index())}
                      >
                        {file.name}
                      </button>
                    )}
                  </For>
                </div>
              </Show>
              <div
                ref={codePanel}
                class="docs-code-block min-h-0 flex-1 overflow-hidden bg-background p-4 text-xs leading-relaxed font-mono"
                dir="ltr"
              >
                <Show
                  when={!source.loading && !source.error}
                  fallback={
                    <pre>{source.loading ? '正在读取源码…' : '源码加载失败。'}</pre>
                  }
                >
                  <CodeEditor
                    source={sourceFiles()[activeFile()]?.source ?? source()?.source ?? ''}
                    language={sourceFiles()[activeFile()]?.language ?? ''}
                  />
                </Show>
              </div>
            </div>
          }
        >
          <div class="relative bg-background" style={{ height: `${props.height}px` }}>
            <Show when={!ready()}>
              <div class="absolute inset-0 z-1 grid place-items-center bg-background" role="status">
                <Spinner size="lg" class="text-primary" aria-label="正在加载示例" />
              </div>
            </Show>
            <Show when={frameMounted()}>
              <iframe
                ref={(element) => {
                  frame = element
                }}
                class="block h-full w-full overflow-hidden border-0 bg-background opacity-0 transition-opacity duration-150 data-[ready=true]:opacity-100"
                data-ready={ready()}
                title={`${props.framework} ${props.layer} ${props.slug} ${props.scene.id}`}
                src={runtimeUrl()}
                loading="lazy"
                scrolling="no"
                allow="fullscreen"
                allowfullscreen
                onLoad={() => {
                  sendRender()
                }}
              />
            </Show>
          </div>
        </Show>
      </div>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg
      class="size-3.5 stroke-current fill-none stroke-[2]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg
      class="size-3.5 stroke-current fill-none stroke-[2]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
    </svg>
  )
}

function OpenIcon() {
  return (
    <svg
      class="size-3.5 stroke-current fill-none stroke-[2]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M14 5h5v5M10 14 19 5" />
      <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  )
}
