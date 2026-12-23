import { computed, isRef, type ComputedRef, type Ref } from 'vue'
import type { RowData, TableFeatures } from '@tanstack/vue-table'
import { useTable as useTanstackTable, type VueTable } from '@tanstack/vue-table'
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

/** 顶层 option 允许直接传 ref / computed；嵌套的可响应值在运行时统一解包。 */
type ReactiveValue<T> = T | Ref<T> | ComputedRef<T>

/** 与 React 版 `UseTableOptions` 同形，但每个顶层字段可以是 ref / computed / getter 读出的值。 */
export type ReactiveUseTableOptions<
  TFeatures extends TableFeatures,
  TData extends RowData,
> = {
  [K in keyof UseTableOptions<TFeatures, TData>]: ReactiveValue<
    UseTableOptions<TFeatures, TData>[K]
  >
}

// 这些字段按引用原样传给 TanStack：feature 注册表与 meta 不是普通配置对象，深拷贝会破坏身份。
const opaqueKeys = new Set(['features', 'meta', 'initialState', 'defaultColumn'])

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

/**
 * 把可响应输入解包成 plain options 快照：ref / computed 取 `.value`，普通配置对象逐层展开，
 * 数组（data / columns）与 class 实例按引用保留。整棵树在 `computed` 里读取，任何被读到的
 * ref、reactive getter 都会成为依赖，驱动 `resolveTableOptions` 重新计算。
 */
function unwrapReactive(value: unknown, key?: string, seen = new WeakSet<object>()): unknown {
  if (isRef(value)) return unwrapReactive(value.value, key, seen)
  if (key !== undefined && opaqueKeys.has(key)) return value
  if (Array.isArray(value) || !isPlainObject(value)) return value
  if (seen.has(value)) return value
  seen.add(value)
  const result: Record<string, unknown> = {}
  for (const entryKey of Object.keys(value)) {
    result[entryKey] = unwrapReactive(value[entryKey], entryKey, seen)
  }
  return result
}

/**
 * 封装后的 useTable：默认服务端（manual* 为 true）、全量 feature 预绑、options 按 feature 分组。
 * 返回标准 TanStack `VueTable` 实例；传 features 或直接用 TanStack 原生 useTable 的逃逸舱始终保留。
 *
 * 响应式：`resolveTableOptions` 是同步纯函数，这里把它放进 `computed`，再用一层 Proxy 把结果
 * 逐 key 暴露给 `@tanstack/vue-table` 的 `useTable`。适配层的 watcher 读取每个 key 时都会追踪到
 * 这个 computed，因此 `data` / `state` / `columns`（ref、computed 或 reactive getter）变化后
 * 会重新解析并通过 `setOptions` 同步到同一个 table 实例。
 */
export function useTable<TFeatures extends TableFeatures, TData extends RowData>(
  options: ReactiveUseTableOptions<TFeatures, TData>,
): VueTable<TFeatures, TData> {
  const resolved = computed(() =>
    resolveTableOptions<TFeatures, TData>(
      unwrapReactive(options) as UseTableOptions<TFeatures, TData>,
      {
        selection: (config: SelectionColumnOptions) => createSelectionColumn<TFeatures, TData>(config),
        expand: (config) => createExpandColumn<TFeatures, TData>(config),
        rowNumber: () => createRowNumberColumn<TFeatures, TData>(),
      },
    ),
  )

  const readKey = (key: PropertyKey): unknown => {
    if (key === 'features') return resolved.value.features
    return (resolved.value.options as Record<PropertyKey, unknown>)[key]
  }

  const tableOptions = new Proxy(
    {},
    {
      get: (_target, key) => readKey(key),
      has: (_target, key) => key === 'features' || Reflect.has(resolved.value.options, key),
      ownKeys: () => {
        const keys = Reflect.ownKeys(resolved.value.options)
        return keys.includes('features') ? keys : ['features', ...keys]
      },
      getOwnPropertyDescriptor: (_target, key) => ({
        configurable: true,
        enumerable: true,
        get: () => readKey(key),
      }),
    },
  )

  return useTanstackTable(tableOptions as never)
}
