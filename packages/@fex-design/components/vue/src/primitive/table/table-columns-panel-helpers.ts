import type { TreeKey } from '@fex-design/core/tree/types'
import {
  canToggleVisibility,
  isColumnVisible,
} from '@fex-design/core/table/column-visibility-model'
import { checkFeature } from '@fex-design/core/tree/features/check'
import { expansionFeature } from '@fex-design/core/tree/features/expansion'
import type { PanelGroup, PanelTreeNode } from './table-columns-panel.types'

export const GROUP_KEY_PREFIX = 'group:'

export function isGroupKey(key: string) {
  return key.startsWith(GROUP_KEY_PREFIX)
}

/** 列的顶层分组；无分组的叶列返回 undefined。 */
export function getRootGroup(column: any) {
  let root = column?.parent
  let current = root
  while (current?.parent) {
    current = current.parent
    root = current
  }
  return root
}

export function getGroupLabel(group: any) {
  const header = group?.columnDef?.header
  if (typeof header === 'string') return header
  const metaLabel = group?.columnDef?.meta?.label
  if (typeof metaLabel === 'string') return metaLabel
  return group?.id ?? 'Columns'
}

export function getColumnZone(column: any): 'start' | 'center' | 'end' {
  const pinned = column?.getIsPinned?.()
  return pinned === 'start' || pinned === 'end' ? pinned : 'center'
}

export const panelTreeFeatures = [
  expansionFeature<PanelTreeNode>(),
  checkFeature<PanelTreeNode>({ mode: 'cascade' }),
]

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
  visibleColumns: readonly any[]
  columnById: ReadonlyMap<string, any>
  rootGroupIdByLeaf: ReadonlyMap<string, string | undefined>
  labelByGroupId: ReadonlyMap<string, string>
  activeId: string | null | undefined
}

/**
 * 面板树模型：分组槽决定分组顺序；叶列归属——
 * - 拖的是分组：按列自身归属，整块跟随分组槽位；
 * - 拖的是叶列 / 空闲：按「最近的分组槽位」归属（ag-grid：列落进哪个分组就属于哪个分组）。
 */
export function buildPanelModel({
  previewSlots,
  visibleColumns,
  columnById,
  rootGroupIdByLeaf,
  labelByGroupId,
  activeId,
}: PanelModelInput): {
  treeData: PanelTreeNode[]
  groupsByKey: Map<string, PanelGroup>
  checkedKeys: TreeKey[]
} {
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
    | { type: 'leaf'; key: string; column: any }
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
    if (!column || !visibleColumns.includes(column)) continue
    let targetKey: string | null = null
    if (activeId && isGroupKey(String(activeId))) {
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
    } else if (
      node.disableCheckbox !== true &&
      isColumnVisible(columnById.get(String(node.key))!)
    ) {
      checkedKeys.push(String(node.key))
    }
  }
  return { treeData, groupsByKey, checkedKeys }
}
