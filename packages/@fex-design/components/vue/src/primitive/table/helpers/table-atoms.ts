/**
 * 读取 TanStack v9 的 state atom 当前值。v9 的表格实例把状态发布为 `table.atoms.<slice>.get()`；
 * 在事件回调等非追踪上下文里调用得到的是一次性快照，在 computed / 渲染里调用则会建立依赖。
 */
export function getTableAtomValue<T = unknown>(table: unknown, slice: string): T | undefined {
  const atoms = (table as { atoms?: Record<string, { get?: () => unknown } | undefined> } | null)
    ?.atoms
  return atoms?.[slice]?.get?.() as T | undefined
}
