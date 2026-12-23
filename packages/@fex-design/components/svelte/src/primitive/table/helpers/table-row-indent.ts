export interface TableRowIndentOptions {
  /** Extra inline-start padding for each nesting level, in px. `0` disables indentation. */
  size?: number
  /** Inline-start padding already applied by the cell (`px-3` in tableContainerClassName). */
  base?: number
}

/**
 * The primitive renders cells headlessly, so it never indents sub rows by itself: the caller picks
 * which columns carry the tree indent (normally the expand column and the first data column).
 * Applying the result to a cell shifts its content by `row.depth * size` without losing the base
 * padding. When the expand column is indented too, give it enough `size` for the deepest button:
 * `12 + depth * size + 28 + 12` px, i.e. left padding, button width and right padding.
 *
 * Svelte 的 style 是字符串，返回可直接赋给 `style` 的声明；不需要缩进时返回空字符串。
 */
export function getTableRowIndentStyle(
  row: { depth: number },
  { size = 20, base = 12 }: TableRowIndentOptions = {},
): string {
  if (row.depth <= 0 || size <= 0) return ''
  return `padding-inline-start:${base + row.depth * size}px`
}
