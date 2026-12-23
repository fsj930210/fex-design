/**
 * 列显隐的 view-model：framework-neutral，只描述"有哪些列 / 是否可见 / 怎么切换"。
 * Panel 用它渲染分组树，右键菜单子菜单用它渲染勾选列表，两者共用同一份判定与写回。
 */

export interface VisibilityColumnLike {
  id: string
  getIsVisible?: () => boolean
  getCanHide?: () => boolean
  toggleVisibility?: () => void
}

export interface VisibilityTableLike {
  getAllLeafColumns: () => readonly VisibilityColumnLike[]
  setColumnVisibility?: (updater: (previous: Record<string, boolean>) => Record<string, boolean>) => void
  resetColumnVisibility?: (visible: boolean) => void
}

export function isColumnVisible(column: VisibilityColumnLike | undefined) {
  return column?.getIsVisible?.() !== false
}

export function canToggleVisibility(column: VisibilityColumnLike | undefined) {
  return column?.getCanHide?.() !== false
}

/** 切换单列。不可隐藏的列直接忽略，与面板勾选框禁用态一致。 */
export function toggleColumnVisibility(column: VisibilityColumnLike) {
  if (!canToggleVisibility(column)) return false
  column.toggleVisibility?.()
  return true
}

/** 批量写入可见性；只写可隐藏的列，搜索过滤掉的列由调用方决定是否传入。 */
export function setColumnsVisibility(
  table: VisibilityTableLike,
  visibility: Readonly<Record<string, boolean>>,
) {
  const allowed = new Set(
    table.getAllLeafColumns().filter(canToggleVisibility).map((column) => column.id),
  )
  const patch: Record<string, boolean> = {}
  for (const [id, visible] of Object.entries(visibility)) {
    if (allowed.has(id)) patch[id] = visible
  }
  table.setColumnVisibility?.((previous) => ({ ...previous, ...patch }))
}

/** 全部显示 / 全部隐藏。不可隐藏的列始终保留，TanStack 的 reset 语义。 */
export function showAllColumns(table: VisibilityTableLike) {
  table.resetColumnVisibility?.(true)
}
