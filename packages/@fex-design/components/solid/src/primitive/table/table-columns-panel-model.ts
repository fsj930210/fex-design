import type { TreeKey } from '@fex-design/core/tree/types'
import {
  canToggleVisibility,
  isColumnVisible,
} from '@fex-design/core/table/column-visibility-model'

export const GROUP_KEY_PREFIX = 'group:'

export function isGroupKey(key: string) {
  return key.startsWith(GROUP_KEY_PREFIX)
}

// 列对象来自 TanStack 运行时实例，字段随 feature 动态挂载；与 React 参考实现同样按 any 处理。
type AnyColumn = any

export interface PanelTreeNode extends Record<string, unknown> {
  key: string
  title: string
  children?: PanelTreeNode[]
  disableCheckbox?: boolean
}

export interface PanelGroup {
  id: string
  label: string
  columns: AnyColumn[]
}

export interface PanelModel {
  treeData: PanelTreeNode[]
  groupsByKey: Map<string, PanelGroup>
  checkedKeys: TreeKey[]
}

/** 列的顶层分组；无分组的叶列返回 undefined。 */
export function getRootGroup(column: AnyColumn) {
  let root = column?.parent
  let current = root
  while (current?.parent) {
    current = current.parent
    root = current
  }
  return root as AnyColumn | undefined
}

export function getGroupLabel(group: AnyColumn): string {
  const header = group?.columnDef?.header
  if (typeof header === 'string') return header
  const metaLabel = group?.columnDef?.meta?.label
  if (typeof metaLabel === 'string') return metaLabel
  return (group?.id as string | undefined) ?? 'Columns'
}

export function getColumnZone(column: AnyColumn): 'start' | 'center' | 'end' {
  const pinned = column.getIsPinned?.()
  return pinned === 'start' || pinned === 'end' ? pinned : 'center'
}

/**
 * Sortable 的 items 是「槽位」序列：分组槽在前、叶列槽跟随，未分组列就是顶层叶列槽。
 * 分组槽也参与拖拽：拖分组 = 整组移动；拖叶列 = 单列移动（可落进别的分组）。
 */
export function buildSortableSlots(
  columnIds: readonly string[],
  rootGroupIdByLeaf: ReadonlyMap<string, string | undefined>,
): string[] {
  const slots: string[] = []
  const emittedGroups = new Set<string>()
  for (const id of columnIds) {
    const rootId = rootGroupIdByLeaf.get(id)
    if (rootId) {
      const groupKey = GROUP_KEY_PREFIX + rootId
      if (!emittedGroups.has(groupKey)) {
        emittedGroups.add(groupKey)
        slots.push(groupKey)
      }
    }
    slots.push(id)
  }
  return slots
}

/**
 * 把面板槽位顺序（分组槽 + 叶列槽）展开成 TanStack 的叶列 columnOrder。
 * 叶列归属：
 * - 拖的是分组（activeIsGroup）：按列自身的顶层分组归属，整块跟随分组槽位；
 * - 拖的是叶列：按「最近的分组槽位」归属（ag-grid：列落进哪个分组就属于哪个分组）。
 */
export function expandSlotOrder(
  slots: readonly string[],
  rootGroupIdByLeaf: ReadonlyMap<string, string | undefined>,
  activeIsGroup: boolean,
): string[] {
  const childrenByGroup = new Map<string, string[]>()
  const assigned = new Set<string>()
  let currentGroupId: string | null = null
  let seenGroupSlot = false
  for (const slot of slots) {
    if (isGroupKey(slot)) {
      currentGroupId = slot.slice(GROUP_KEY_PREFIX.length)
      seenGroupSlot = true
      continue
    }
    const targetId = activeIsGroup
      ? (rootGroupIdByLeaf.get(slot) ?? null)
      : seenGroupSlot
        ? currentGroupId
        : null
    if (targetId) {
      assigned.add(slot)
      const children = childrenByGroup.get(targetId) ?? []
      children.push(slot)
      childrenByGroup.set(targetId, children)
    }
  }
  const order: string[] = []
  const emitted = new Set<string>()
  for (const slot of slots) {
    if (isGroupKey(slot)) {
      for (const leafId of childrenByGroup.get(slot.slice(GROUP_KEY_PREFIX.length)) ?? []) {
        if (!emitted.has(leafId)) {
          emitted.add(leafId)
          order.push(leafId)
        }
      }
    } else if (!assigned.has(slot)) {
      order.push(slot)
    }
  }
  return order
}

export interface PanelModelInput {
  previewSlots: readonly string[]
  columnIds: readonly string[]
  columnById: ReadonlyMap<string, AnyColumn>
  rootGroupIdByLeaf: ReadonlyMap<string, string | undefined>
  labelByGroupId: ReadonlyMap<string, string>
  visibleColumns: readonly AnyColumn[]
  activeIsGroup: boolean
}

/**
 * 面板树模型：分组槽决定分组顺序；叶列归属——
 * - 拖的是分组：按列自身归属，整块跟随分组槽位；
 * - 拖的是叶列 / 空闲：按「最近的分组槽位」归属（ag-grid：列落进哪个分组就属于哪个分组）。
 */
export function buildPanelModel({
  previewSlots,
  columnById,
  rootGroupIdByLeaf,
  labelByGroupId,
  visibleColumns,
  activeIsGroup,
}: PanelModelInput): PanelModel {
  const visibleIds = new Set(visibleColumns.map((column) => column.id))
  const groupAccByKey = new Map<string, PanelGroup>()
  const ensureGroup = (key: string) => {
    let group = groupAccByKey.get(key)
    if (!group) {
      const id = key.slice(GROUP_KEY_PREFIX.length)
      group = { id, label: labelByGroupId.get(id) ?? id, columns: [] }
      groupAccByKey.set(key, group)
    }
    return group
  }
  const nodeSequence: (
    | { type: 'group'; key: string }
    | { type: 'leaf'; key: string; column: AnyColumn }
  )[] = []
  const seenGroupKeys = new Set<string>()
  let currentGroupKey: string | null = null
  let seenGroupSlot = false
  for (const slot of previewSlots) {
    if (isGroupKey(slot)) {
      currentGroupKey = slot
      seenGroupSlot = true
      if (!seenGroupKeys.has(slot)) {
        seenGroupKeys.add(slot)
        ensureGroup(slot)
        nodeSequence.push({ type: 'group', key: slot })
      }
      continue
    }
    const column = columnById.get(slot)
    if (!column || !visibleIds.has(column.id)) continue
    let targetKey: string | null = null
    if (activeIsGroup) {
      const rootId = rootGroupIdByLeaf.get(slot)
      if (rootId) targetKey = GROUP_KEY_PREFIX + rootId
    } else {
      targetKey = seenGroupSlot ? currentGroupKey : null
    }
    if (targetKey) {
      ensureGroup(targetKey).columns.push(column)
    } else {
      nodeSequence.push({ type: 'leaf', key: slot, column })
    }
  }

  const groupsByKey = new Map<string, PanelGroup>()
  const treeData: PanelTreeNode[] = []
  for (const node of nodeSequence) {
    if (node.type === 'group') {
      const group = groupAccByKey.get(node.key)!
      if (group.columns.length === 0) continue
      groupsByKey.set(node.key, group)
      treeData.push({
        key: node.key,
        title: group.label,
        disableCheckbox: !group.columns.some(canToggleVisibility),
        children: group.columns.map((column) => ({
          key: column.id,
          title: column.id,
          disableCheckbox: !canToggleVisibility(column),
        })),
      })
    } else {
      treeData.push({
        key: node.key,
        title: node.column.id,
        disableCheckbox: !canToggleVisibility(node.column),
      })
    }
  }

  const checkedKeys: TreeKey[] = []
  for (const node of treeData) {
    if (node.children) {
      const key = String(node.key)
      const group = groupsByKey.get(key)!
      const checkable = group.columns.filter(canToggleVisibility)
      const visible = checkable.filter(isColumnVisible)
      if (checkable.length > 0 && visible.length === checkable.length) checkedKeys.push(key)
      for (const column of visible) checkedKeys.push(column.id)
    } else {
      const column = columnById.get(String(node.key))
      if (node.disableCheckbox !== true && column && isColumnVisible(column)) {
        checkedKeys.push(String(node.key))
      }
    }
  }
  return { treeData, groupsByKey, checkedKeys }
}
