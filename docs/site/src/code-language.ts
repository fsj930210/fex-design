import { javascript, typescriptLanguage } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { Prec, type EditorState, type Extension } from '@codemirror/state'
import {
  codeFolding,
  foldNodeProp,
  foldService,
  getIndentation,
  indentUnit,
  syntaxTree,
} from '@codemirror/language'

/**
 * 语言标识到 CM6 解析器的映射。
 *
 * Vue / Svelte 都是「模板 + 脚本」的混合文件，用 HTML 解析器处理标签结构，
 * 并把 `<script>` 交给 TypeScript 解析器，这样模板块和脚本块都能折叠。
 */
const languageByName: Record<string, () => Extension> = {
  ts: () => javascript({ typescript: true }),
  tsx: () => javascript({ typescript: true, jsx: true }),
  js: () => javascript({ jsx: true }),
  jsx: () => javascript({ jsx: true }),
  mjs: () => javascript({ jsx: true }),
  vue: () => html({ nestedLanguages: [{ tag: 'script', parser: typescriptLanguage.parser }] }),
  svelte: () => html({ nestedLanguages: [{ tag: 'script', parser: typescriptLanguage.parser }] }),
  html: () => html(),
  htm: () => html(),
}

/**
 * 语言别名归一：把构建期产出的语言标识统一到解析器映射表的键。
 *
 * Angular 示例用 `typescript`，其余用 `ts` / `tsx`。
 */
const languageAliases: Record<string, string> = {
  typescript: 'ts',
  javascript: 'js',
}

/**
 * 归一化语言标识：去掉路径与前导点，取扩展名。
 * `basic.vue` / `./parts/x.ts` / `.ts` 都归一到 `vue` / `ts` / `ts`。
 */
export function normalizeLanguage(language: string | undefined): string {
  if (!language) return 'text'
  const fileName = language.split(/[\\/]/).pop() ?? ''
  const withoutDot = fileName.replace(/^\./, '')
  const extension = withoutDot.includes('.')
    ? withoutDot.split('.').pop() ?? ''
    : withoutDot
  const normalized = extension.toLowerCase()
  return languageAliases[normalized] ?? normalized
}

/**
 * 语法折叠判定。
 *
 * 复用语言包在语法节点上注册的 `foldNodeProp`，
 * 与 CM6 默认的语法折叠一致（函数体、对象字面量、JSX 元素、HTML 标签块）。
 */
function syntaxFoldRange(state: EditorState, lineStart: number, lineEnd: number) {
  const tree = syntaxTree(state)
  if (tree.length < lineEnd) return null

  const stack = tree.resolveStack(lineEnd, 1)
  if (!stack) return null
  let found: { from: number; to: number } | null = null
  let iter: typeof stack | null = stack
  while (iter) {
    const node = iter.node
    if (node.to <= lineEnd || node.from > lineEnd) {
      iter = iter.next
      continue
    }
    if (found && node.from < lineStart) break
    const prop = node.type.prop(foldNodeProp)
    if (prop) {
      const value = prop(node, state)
      if (value && value.from <= lineEnd && value.from >= lineStart && value.to > lineEnd) {
        found = value
      }
    }
    iter = iter.next
  }
  return found
}

/**
 * 按缩进折叠。
 *
 * CM6 默认只按语法节点折叠，因此 `return (` 这类「括号跨行」的语句不会成为折叠点。
 * 这里按缩进层级补齐：以本行缩进为基准，折叠到该层级结束的位置 —— 与 VS Code 一致。
 */
function indentFoldRange(state: EditorState, lineStart: number) {
  const line = state.doc.lineAt(lineStart)
  if (!line.text.trim()) return null

  const baseIndent = getIndentation(state, lineStart)
  if (baseIndent === null) return null

  let from = line.to
  let to = line.to
  let found = false

  for (let pos = line.to + 1; pos <= state.doc.length; ) {
    const next = state.doc.lineAt(pos)
    const nextIndent = getIndentation(state, next.from)
    if (nextIndent === null) {
      pos = next.to + 1
      continue
    }
    if (nextIndent <= baseIndent) break
    if (!found) {
      from = next.from
      found = true
    }
    to = next.to
    pos = next.to + 1
  }

  return found ? { from, to } : null
}

/**
 * 折叠判定服务：语法折叠优先，语法无结果时按缩进折叠。
 *
 * 这样函数体、JSX、标签块按语法边界折叠，
 * 而 `return (` 这类跨行语句按缩进折叠，与 VS Code 的行为一致。
 */
function foldServiceImpl(state: EditorState, lineStart: number, lineEnd: number) {
  return syntaxFoldRange(state, lineStart, lineEnd) ?? indentFoldRange(state, lineStart)
}

/**
 * 取语言对应的解析扩展；未知语言返回空扩展（按纯文本渲染）。
 */
export function languageExtension(language: string | undefined): Extension {
  const factory = languageByName[normalizeLanguage(language)]
  return factory ? factory() : []
}

/**
 * 代码折叠扩展。
 *
 * `codeFolding()` 提供折叠状态与占位符，
 * `foldService` 提供「哪些行可折叠」的判定 —— 这里在语法折叠之外补上缩进折叠。
 */
export function codeFoldingExtension(): Extension {
  return [
    codeFolding(),
    indentUnit.of('  '),
    Prec.high(foldService.of(foldServiceImpl)),
  ]
}
