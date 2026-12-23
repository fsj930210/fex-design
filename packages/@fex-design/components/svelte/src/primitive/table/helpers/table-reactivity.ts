/**
 * 表头与单元格读取表状态的统一入口。
 *
 * React 的表实例带 `state` 快照字段；Svelte 适配器返回的是 v9 原始 `Table`，
 * 状态挂在 `table.atoms` / `table.store` 上。在 `$derived` / 模板里读 `store.get()`
 * 会订阅整个表状态（Svelte 适配器把它桥接进 rune 依赖），事件回调里读同样可用。
 */
export function trackTableState(table: unknown): void {
  ;(table as { store?: { get?: () => unknown } } | undefined)?.store?.get?.()
}

/** 读取某个状态切片；未注册该 feature 时回退到受控 options.state。 */
export function readTableState<T = unknown>(table: unknown, key: string): T | undefined {
  const api = table as
    | {
        atoms?: Record<string, { get?: () => unknown } | undefined>
        options?: { state?: Record<string, unknown> }
      }
    | undefined
  const atom = api?.atoms?.[key]
  if (atom?.get) return atom.get() as T
  return api?.options?.state?.[key] as T | undefined
}
