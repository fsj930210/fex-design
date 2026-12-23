import { createEffect, onCleanup } from 'solid-js'
import { render } from 'solid-js/web'
import { EditorState } from '@codemirror/state'
import { EditorView, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap } from '@codemirror/commands'
import { foldGutter, foldKeymap } from '@codemirror/language'
import { ChevronDownIcon } from '@fex-design/solid/icons/chevron-down'
import { ChevronRightIcon } from '@fex-design/solid/icons/chevron-right'
import './code-editor.css'
import { codeHighlighting } from './code-highlight'
import { codeFoldingExtension, languageExtension } from './code-language'

/**
 * 折叠标记图标。
 *
 * 复用站点现成的 chevron 图标组件（`@fex-design/solid/icons/chevron-down` 等），
 * 与仓库内其他组件保持一致，不另造图标。
 *
 * CM6 官方标记是纯文本（`⌄` / `›`），按基线排布、与代码行对齐；
 * 这里返回同样式式的 inline 盒子承载 SVG，保持相同的基线行为。
 *
 * `open` 为 true 表示该行可折叠（当前展开），false 表示已折叠。
 */
function foldMarkerIcon(open: boolean): HTMLElement {
  const wrapper = document.createElement('span')
  wrapper.className = 'cm-fold-marker'
  wrapper.setAttribute('aria-hidden', 'true')
  render(() => (open ? <ChevronDownIcon /> : <ChevronRightIcon />), wrapper)
  return wrapper
}

/**
 * 只读代码编辑器，带编辑器级折叠能力。
 *
 * 直接使用 CodeMirror 6 的官方扩展：
 * - `foldGutter()` 提供行首折叠箭头
 * - `codeFolding()` 管理折叠状态与折叠占位符
 * - `foldKeymap` 提供 Ctrl+Shift+[ / ] 等折叠快捷键
 *
 * 因此折叠行为与 VS Code 等编辑器一致，不需要自行拼装 DOM。
 */
export function CodeEditor(props: {
  /** 原始源码 */
  source: string
  /** 语言标识，如 tsx / vue / svelte / html */
  language?: string
}) {
  let host!: HTMLDivElement
  let view: EditorView | undefined

  createEffect(() => {
    const source = props.source
    const language = props.language

    view?.destroy()
    host.innerHTML = ''

    const state = EditorState.create({
      doc: source,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        // 长代码换行显示，与原静态高亮的 pre-wrap 行为一致，避免横向滚动条。
        EditorView.lineWrapping,
        foldGutter({ markerDOM: foldMarkerIcon }),
        codeFoldingExtension(),
        keymap.of([...foldKeymap, ...defaultKeymap]),
        codeHighlighting(),
        languageExtension(language),
        // 只读：不可编辑，但保留滚动与折叠交互。
        EditorState.readOnly.of(true),
        EditorView.editable.of(false),
        EditorView.theme({
          '&': { height: '100%' },
          '.cm-scroller': {
            fontFamily: 'inherit',
            lineHeight: '1.625',
          },
          '.cm-content': { paddingLeft: '8px' },
          '.cm-gutters': {
            backgroundColor: 'transparent',
            borderRight: 'none',
          },
          '.cm-activeLineGutter': { backgroundColor: 'transparent' },
          '.cm-line': { padding: '0' },
        }),
      ],
    })

    view = new EditorView({ state, parent: host })
  })

  onCleanup(() => {
    view?.destroy()
    view = undefined
  })

  return <div ref={host} class="code-editor h-full min-w-0 text-foreground" />
}
