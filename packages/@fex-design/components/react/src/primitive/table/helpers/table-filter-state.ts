/**
 * A filter counts as "active" only when it actually narrows the rows.
 *
 * TanStack keeps whatever value was handed to `setFilterValue`, and the panel speaks the same
 * language as form controls: clearing a text input yields `''` and deselecting every checkbox yields
 * `[]`. Both are falsy as filters but neither is `undefined`, so a naive `value !== undefined` check
 * would paint the header icon as filtered on a table that is showing every row.
 */
export function isColumnFilterActive(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return false
  if (Array.isArray(value)) return value.length > 0
  return true
}
