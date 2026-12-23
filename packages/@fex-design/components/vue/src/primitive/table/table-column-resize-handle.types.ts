import type { Header, TableFeatures } from '@tanstack/vue-table'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import type { HTMLAttributes } from 'vue'

export interface TableColumnResizeHandleProps<TFeatures extends TableFeatures>
  extends Omit<HTMLAttributes, 'onMousedown' | 'onTouchstart' | 'onDblclick'> {
  header: Header<TFeatures, any>
  label?: string
  onResizeStart?: (header: Header<TFeatures, any>) => void
  onResizeEnd?: (header: Header<TFeatures, any>) => void
  /** 双击时覆盖默认 core autosize；不传则量内容并把列宽设为刚好装下。 */
  onDoubleClickAutoSize?: (header: Header<TFeatures, any>) => void
  /** 透传给 core 测量器。 */
  autoSizeOptions?: ColumnAutoSizeOptions
}
