import type { RowData, TableFeatures } from '@tanstack/table-core'
import { injectTable, type AngularTable } from '@tanstack/angular-table'
import { resolveTableOptions } from '@fex-design/core/table/use-table-options'
export type {
  SelectionCheckboxProps,
  SelectionRowInfo,
  TableExpandColumnConfig,
  TableSelectionColumnConfig,
} from '@fex-design/core/table/use-table-options'
import type { UseTableOptions } from '@fex-design/core/table/use-table-options'
import { createSelectionColumn, type SelectionColumnOptions } from './selection-column'
import { createExpandColumn } from './expand-column'
import { createRowNumberColumn } from './row-number-column'

export { defaultFeatureSet, defaultTableFeatures } from '@fex-design/core/table/feature-set'
/** 自定义 header / cell 的渲染入口：示例与业务列都从这里拿，不直接引 TanStack 包。 */
export { FlexRender, FlexRenderCell, FlexRenderDirective, flexRenderComponent } from '@tanstack/angular-table'
export type {
  SpecialColumnConfig,
  SpecialColumnPosition,
  UseTableOptions,
} from '@fex-design/core/table/use-table-options'

/**
 * 封装后的 useTable：默认服务端（manual* 为 true）、全量 feature 预绑、options 按 feature 分组。
 *
 * Angular 适配器的 `injectTable` 会在 options 工厂读取的 signal 变化时重跑，因此这里接受
 * options 工厂（或 signal）：`useTable(() => ({ ...options, data: this.data() }))`。
 * 传普通对象只解析一次；要在数据/状态变化时刷新，请把 signal 读取放进工厂。
 * 传 features 或直接用 TanStack 原生 injectTable 的逃逸舱始终保留。
 */
export function useTable<TFeatures extends TableFeatures, TData extends RowData>(
  options:
    | UseTableOptions<TFeatures, TData>
    | (() => UseTableOptions<TFeatures, TData>),
): AngularTable<TFeatures, TData> {
  const read = typeof options === 'function' ? options : () => options
  return injectTable(() => {
    const resolved = resolveTableOptions(read(), {
      selection: (config: SelectionColumnOptions) => createSelectionColumn<TFeatures, TData>(config),
      expand: (config) => createExpandColumn<TFeatures, TData>(config),
      rowNumber: () => createRowNumberColumn<TFeatures, TData>(),
    })
    return {
      ...resolved.options,
      features: resolved.features,
    } as never
  })
}
