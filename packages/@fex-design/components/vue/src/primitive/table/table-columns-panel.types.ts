import type { RowData, Table, TableFeatures } from '@tanstack/vue-table'
import type {
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
} from '@fex-design/core/sortable/types'
import type { UseSortableOptions } from '@fex-design/vue/primitive/sortable'
import type { VNodeChild } from 'vue'

export interface PanelGroup {
  id: string
  label: string
  columns: any[]
}

export type PanelTreeNode = Record<string, unknown> & {
  key: string
  title: string
  children?: PanelTreeNode[]
  disableCheckbox?: boolean
}

export interface TableColumnsPanelProps<
  TFeatures extends TableFeatures,
  TData extends RowData,
> {
  table: Table<TFeatures, TData>
  trigger?: VNodeChild
  className?: string
  title?: VNodeChild
  searchPlaceholder?: string
  /** 显示每行的显隐勾选框，默认 true。纯排序场景可以关掉。 */
  showCheckbox?: boolean
  /** 显示每行的拖拽把手，默认 true。关掉后整行仍可拖拽。 */
  showHandle?: boolean
  /** 是否允许面板内拖拽排序，默认 true。纯显隐场景传 false，把手和 Reset order 都不会渲染。 */
  enableReorder?: boolean
  canDrop?: UseSortableOptions<string[]>['canDrop']
  onChange?: (columnOrder: string[]) => void
  onDragStart?: (event: SortableDragStartEvent<string[]>) => void
  onDragMove?: (event: SortableDragMoveEvent<string[]>) => void
  onDragOver?: (event: SortableDragOverEvent<string[]>) => void
  onDragEnd?: (event: SortableDragEndEvent<string[]>) => void
  onDragCancel?: (event: SortableDragCancelEvent<string[]>) => void
}
