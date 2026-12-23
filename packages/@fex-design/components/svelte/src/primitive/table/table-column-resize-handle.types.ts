import type { HTMLAttributes } from 'svelte/elements'
import type { Header, TableFeatures } from '@tanstack/svelte-table'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'

export interface TableColumnResizeHandleProps<TFeatures extends TableFeatures = TableFeatures>
  extends Omit<
    HTMLAttributes<HTMLSpanElement>,
    | 'onmousedown'
    | 'onmouseup'
    | 'ontouchstart'
    | 'ontouchend'
    | 'ondblclick'
    | 'onkeydown'
    | 'class'
    | 'children'
  > {
  header: Header<TFeatures, any>
  label?: string
  onResizeStart?: (header: Header<TFeatures, any>) => void
  onResizeEnd?: (header: Header<TFeatures, any>) => void
  /** 双击时覆盖默认 core autosize；不传则量内容并把列宽设为刚好装下。 */
  onDoubleClickAutoSize?: (header: Header<TFeatures, any>) => void
  /** 透传给 core 测量器。 */
  autoSizeOptions?: ColumnAutoSizeOptions
  class?: string | undefined | null
}
