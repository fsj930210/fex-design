import type { RowData, TableFeatures, TableOptions } from '@tanstack/table-core'
import { createTable, type SolidTable } from '@tanstack/solid-table'
import { resolveTableOptions } from '@fex-design/core/table/use-table-options'
import type { UseTableOptions } from '@fex-design/core/table/use-table-options'
import { createMemo } from 'solid-js'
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
 * 返回标准 TanStack Solid table 实例；传 features 或直接用 TanStack 原生 createTable 的逃逸舱始终保留。
 *
 * 响应式桥接：`resolveTableOptions` 是一次纯计算，把它包进 `createMemo` 并在读取用户 options 时
 * 建立依赖。交给 `createTable` 的对象是固定 key 的 getter 集合（key 取首次解析结果），每个
 * getter 都读 `resolved()`：表格内部的 `createComputed` 读取 `state` 时会订阅到这个 memo，
 * 用户传入的 `data` / `columns` / `state` / 分页 等任何响应式来源变化都会重新下发 options，
 * 不会在首帧被快照冻结。
 */
export type UseTableOptionsInput<TFeatures extends TableFeatures, TData extends RowData> =
  | UseTableOptions<TFeatures, TData>
  | (() => UseTableOptions<TFeatures, TData>)

export function useTable<TFeatures extends TableFeatures, TData extends RowData>(
  options: UseTableOptionsInput<TFeatures, TData>,
): SolidTable<TFeatures, TData> {
  // Solid 下响应式字段推荐传 accessor `() => ({ data: rows(), ... })`；也接受 React 风格对象，
  // 此时字段本身是 getter 或来自 Solid store 才能持续触发重算。
  const readOptions = (): UseTableOptions<TFeatures, TData> =>
    typeof options === 'function'
      ? (options as () => UseTableOptions<TFeatures, TData>)()
      : options
  const resolved = createMemo(() =>
    resolveTableOptions(readOptions(), {
      selection: (config: SelectionColumnOptions) => createSelectionColumn<TFeatures, TData>(config),
      expand: (config) => createExpandColumn<TFeatures, TData>(config),
      rowNumber: () => createRowNumberColumn<TFeatures, TData>(),
    }),
  )
  // 首次解析同步执行：createTable 在构造时就要枚举 key 并读取 features。
  const initial = resolved()
  const reactiveOptions: Record<string, unknown> = {
    features: initial.features,
  }
  for (const key of Object.keys(initial.options)) {
    if (key === 'features') continue
    Object.defineProperty(reactiveOptions, key, {
      enumerable: true,
      get: () => (resolved().options as Record<string, unknown>)[key],
    })
  }
  // 断言原因：resolveTableOptions 返回的是 TanStack 原生 TableOptions 形状，只是运行时用 getter
  // 逐 key 延迟读取以保持响应性；key 集合在构造时已经固定，类型无法从动态属性描述符推导。
  return createTable(reactiveOptions as unknown as TableOptions<TFeatures, TData>)
}
