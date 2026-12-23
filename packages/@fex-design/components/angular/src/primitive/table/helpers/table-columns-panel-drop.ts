import type { SortableDropEvent } from '@fex-design/core/sortable/types'
import { isColumnVisible } from '@fex-design/core/table/column-visibility-model'
import {
  expandSlotOrder,
  getColumnZone,
  GROUP_KEY_PREFIX,
  isGroupKey,
  type PanelGroup,
} from './table-columns-panel-model'

export function getPanelOverlayLabel(
  activeKey: string,
  groupsByKey: ReadonlyMap<string, PanelGroup>,
  columnById: ReadonlyMap<string, any>,
) {
  if (isGroupKey(activeKey)) {
    return groupsByKey.get(activeKey)?.label ?? activeKey.slice(GROUP_KEY_PREFIX.length)
  }
  return columnById.get(activeKey)?.id ?? activeKey
}

export function getPanelOverlayCount(
  activeKey: string,
  groupsByKey: ReadonlyMap<string, PanelGroup>,
  showCheckbox: boolean,
) {
  if (!showCheckbox || !isGroupKey(activeKey)) return undefined
  const group = groupsByKey.get(activeKey)
  if (!group) return undefined
  return `${group.columns.filter(isColumnVisible).length}/${group.columns.length}`
}

export interface PanelDropPinningOptions {
  columns: readonly any[]
  rootGroupIdByLeaf: ReadonlyMap<string, string | undefined>
  activeIsGroup: boolean
  table: any
}

/** v9 的 start/end 区按 columnPinning 数组渲染，跨区落点必须改写归属；拖分组时整组一起换区。 */
export function commitPanelDropPinning(
  event: SortableDropEvent<string[]>,
  { columns, rootGroupIdByLeaf, activeIsGroup, table }: PanelDropPinningOptions,
) {
  const committed = expandSlotOrder(event.previewItems, rootGroupIdByLeaf, activeIsGroup)
  const pinning = table.state?.columnPinning as { start: string[]; end: string[] } | undefined
  const overColumn = event.over
    ? columns.find((column) => column.id === String(event.over!.id))
    : undefined
  if (!pinning || !overColumn) return
  const activeId = String(event.active.id)
  const activeGroupId = isGroupKey(activeId) ? activeId.slice(GROUP_KEY_PREFIX.length) : null
  const activeIds = activeGroupId
    ? committed.filter((id) => rootGroupIdByLeaf.get(id) === activeGroupId)
    : [activeId]
  const zoneById = new Map(columns.map((column) => [column.id, getColumnZone(column)]))
  const overZone = getColumnZone(overColumn)
  for (const id of activeIds) zoneById.set(id, overZone)
  table.setColumnPinning?.({
    start: committed.filter((id) => zoneById.get(id) === 'start'),
    end: committed.filter((id) => zoneById.get(id) === 'end'),
  })
}
