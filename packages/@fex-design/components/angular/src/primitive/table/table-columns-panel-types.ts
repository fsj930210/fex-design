import type { TemplateRef } from '@angular/core'
import type { RowData, Table, TableFeatures } from '@tanstack/angular-table'
import type { SortableDropContext } from '@fex-design/core/sortable/types'

export interface TableColumnsPanelProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  table: Table<TFeatures, TData>
  trigger?: string | TemplateRef<unknown>
  class?: string
  title?: string | TemplateRef<unknown>
  searchPlaceholder?: string
  showCheckbox?: boolean
  showHandle?: boolean
  enableReorder?: boolean
  canDrop?: ((context: SortableDropContext<string[]>) => boolean) | undefined
}
