import type { RowData, TableFeatures } from '@tanstack/table-core'
import { useTable as useTanstackTable, type ReactTable } from '@tanstack/react-table'
import { resolveTableOptions } from '@fex-design/core/table/use-table-options'
import type { UseTableOptions } from '@fex-design/core/table/use-table-options'
import { createSelectionColumn, type SelectionColumnOptions } from './selection-column'
import { createExpandColumn } from './expand-column'
import { createRowNumberColumn } from './row-number-column'

export { defaultFeatureSet, defaultTableFeatures } from '@fex-design/core/table/feature-set'
export type {
  SpecialColumnConfig,
  SpecialColumnPosition,
  UseTableOptions,
} from '@fex-design/core/table/use-table-options'
export type {
  SelectionCheckboxProps,
  SelectionRowInfo,
  TableExpandColumnConfig,
  TableSelectionColumnConfig,
} from '@fex-design/core/table/use-table-options'

/**
 * 封装后的 useTable：默认服务端（manual* 为 true）、全量 feature 预绑、options 按 feature 分组。
 * 选择/展开列工厂接收 rowSelection / expanded 组配置；返回标准 TanStack table 实例，
 * 传 features 或直接用 TanStack 原生 useTable 的逃逸舱始终保留。
 */
export function useTable<TFeatures extends TableFeatures, TData extends RowData>(
  options: UseTableOptions<TFeatures, TData>,
): ReactTable<TFeatures, TData> {
  const resolved = resolveTableOptions(options, {
    selection: (config: SelectionColumnOptions) => createSelectionColumn<TFeatures, TData>(config),
    expand: (config) => createExpandColumn<TFeatures, TData>(config),
    rowNumber: () => createRowNumberColumn<TFeatures, TData>(),
  })
  return useTanstackTable({
    ...resolved.options,
    features: resolved.features,
  } as never)
}
