import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

/**
 * 代码高亮样式。
 *
 * 配色沿用 Shiki 的 GitHub 双主题（github-light / github-dark），
 * 这样示例源码从静态高亮切换到编辑器后，视觉保持一致。
 * 颜色统一走 CSS 变量，随站点的 `data-theme` 自动切换明暗。
 */
const codeHighlightStyle = HighlightStyle.define([
  { tag: tags.comment, color: 'var(--code-comment)', fontStyle: 'italic' },
  { tag: tags.keyword, color: 'var(--code-keyword)' },
  { tag: tags.definitionKeyword, color: 'var(--code-keyword)' },
  { tag: tags.moduleKeyword, color: 'var(--code-keyword)' },
  { tag: tags.operatorKeyword, color: 'var(--code-keyword)' },
  { tag: tags.controlKeyword, color: 'var(--code-keyword)' },
  { tag: tags.string, color: 'var(--code-string)' },
  { tag: tags.regexp, color: 'var(--code-string)' },
  { tag: tags.number, color: 'var(--code-number)' },
  { tag: tags.bool, color: 'var(--code-number)' },
  { tag: tags.variableName, color: 'var(--code-variable)' },
  { tag: tags.typeName, color: 'var(--code-type)' },
  { tag: tags.className, color: 'var(--code-type)' },
  { tag: tags.function(tags.variableName), color: 'var(--code-function)' },
  { tag: tags.propertyName, color: 'var(--code-property)' },
  { tag: tags.tagName, color: 'var(--code-tag)' },
  { tag: tags.attributeName, color: 'var(--code-attribute)' },
  { tag: tags.labelName, color: 'var(--code-tag)' },
  { tag: tags.punctuation, color: 'var(--code-punctuation)' },
  { tag: tags.bracket, color: 'var(--code-punctuation)' },
  { tag: tags.meta, color: 'var(--code-property)' },
  { tag: tags.invalid, color: 'var(--code-invalid)' },
])

/**
 * 代码高亮扩展。
 *
 * `fallback: true` 让未识别语言也用这套样式兜底。
 */
export function codeHighlighting() {
  return syntaxHighlighting(codeHighlightStyle, { fallback: true })
}
