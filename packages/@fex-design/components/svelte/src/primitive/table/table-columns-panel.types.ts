import type { RowData, SvelteTable, TableFeatures } from '@tanstack/svelte-table'
import type { Snippet } from 'svelte'
import type {
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
} from '@fex-design/core/sortable/types'
import type { UseSortableOptions } from '../sortable'

export interface TableColumnsPanelProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  table: SvelteTable<TFeatures, TData>
  trigger?: string | Snippet | undefined
  className?: string | undefined
  title?: string | Snippet | undefined
  searchPlaceholder?: string | undefined
  /** 显示每行的显隐勾选框，默认 true。纯排序场景可以关掉。 */
  showCheckbox?: boolean | undefined
  /** 显示每行的拖拽把手，默认 true。关掉后整行仍可拖拽。 */
  showHandle?: boolean | undefined
  /** 是否允许面板内拖拽排序，默认 true。纯显隐场景传 false，把手和 Reset order 都不会渲染。 */
  enableReorder?: boolean | undefined
  canDrop?: UseSortableOptions<string[]>['canDrop']
  onChange?: ((columnOrder: string[]) => void) | undefined
  onDragStart?: ((event: SortableDragStartEvent<string[]>) => void) | undefined
  onDragMove?: ((event: SortableDragMoveEvent<string[]>) => void) | undefined
  onDragOver?: ((event: SortableDragOverEvent<string[]>) => void) | undefined
  onDragEnd?: ((event: SortableDragEndEvent<string[]>) => void) | undefined
  onDragCancel?: ((event: SortableDragCancelEvent<string[]>) => void) | undefined
}
