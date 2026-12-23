import type { RowData, TableFeatures, TableOptions } from '@tanstack/svelte-table'
import { createTable, type SvelteTable } from '@tanstack/svelte-table'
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
 * 封装后的 Svelte `useTable`：默认服务端（manual* 为 true）、全量 feature 预绑、options 按 feature 分组。
 *
 * 调用方用 getter 暴露响应式 options 即可（`get data() { return data }`），
 * 内部把 `resolveTableOptions` 的结果用 getter 代理交给官方 `createTable`；
 * 适配器在 `$effect.pre` 里读取每个 key，派生值变化会重新同步到表实例。
 */
export function useTable<TFeatures extends TableFeatures, TData extends RowData>(
  options: UseTableOptions<TFeatures, TData>,
): SvelteTable<TFeatures, TData> {
  const resolved = $derived(
    resolveTableOptions(options, {
      selection: (config: SelectionColumnOptions) => createSelectionColumn<TFeatures, TData>(config),
      expand: (config) => createExpandColumn<TFeatures, TData>(config),
      rowNumber: () => createRowNumberColumn<TFeatures, TData>(),
    }),
  )

  // createTable 在初始化时用 Object.getOwnPropertyDescriptors 快照 key 集合，
  // 所以 key 集合按当前 resolved.options 暴露；每个 key 的读取回到响应式的 resolved。
  const reactiveOptions = new Proxy({} as Record<PropertyKey, unknown>, {
    get(_target, key) {
      const current = resolved
      if (key === 'features') return current.features
      return (current.options as Record<PropertyKey, unknown>)[key]
    },
    has(_target, key) {
      const current = resolved
      return key === 'features' || Object.hasOwn(current.options as object, key)
    },
    ownKeys() {
      const current = resolved
      const keys = new Set<string | symbol>([
        'features',
        ...(Reflect.ownKeys(current.options as object) as (string | symbol)[]),
      ] as (string | symbol)[])
      return [...keys]
    },
    getOwnPropertyDescriptor(_target, key) {
      const current = resolved
      if (key === 'features' || Object.hasOwn(current.options as object, key)) {
        return {
          configurable: true,
          enumerable: true,
          get: () =>
            key === 'features' ? resolved.features : (resolved.options as Record<PropertyKey, unknown>)[key],
        }
      }
      return undefined
    },
  })

  return createTable(reactiveOptions as unknown as TableOptions<TFeatures, TData>)
}
