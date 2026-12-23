/** 列面板拖拽落点与浮层文案的纯逻辑，从 table-columns-panel.tsx 拆出以保持单文件行数上限。 */
import type { SortableDropEvent } from '@fex-design/core/sortable/types'
import { isColumnVisible } from '@fex-design/core/table/column-visibility-model'
import { getColumnZone, GROUP_KEY_PREFIX, isGroupKey, type PanelGroup } from './table-columns-panel-model'

type PanelColumn = Record<string, any>

export interface ApplyPanelColumnDropOptions {
  tableApi: () => any
  columns: () => PanelColumn[]
  columnById: () => Map<string, PanelColumn>
  rootGroupIdByLeaf: () => Map<string, string | undefined>
  committed: string[]
  event: SortableDropEvent<string[]>
}

/**
 * 跨固定区落点改写归属：v9 的 start/end 区按 columnPinning 数组渲染，不改写归属的话
 * 列会被渲染抽回原区；拖分组时整组的列一起换区。
 */
export function applyPanelColumnDrop(options: ApplyPanelColumnDropOptions) {
  const pinning = options.tableApi().state?.columnPinning as
    | { start: string[]; end: string[] }
    | undefined
  const overColumn = options.event.over
    ? options.columnById().get(String(options.event.over.id))
    : undefined
  if (!pinning || !overColumn) return
  const activeId = String(options.event.active.id)
  const activeGroupId = isGroupKey(activeId) ? activeId.slice(GROUP_KEY_PREFIX.length) : null
  const activeIds = activeGroupId
    ? options.committed.filter((id) => options.rootGroupIdByLeaf().get(id) === activeGroupId)
    : [activeId]
  const zoneById = new Map(options.columns().map((column) => [column.id, getColumnZone(column)]))
  const overZone = getColumnZone(overColumn)
  for (const id of activeIds) zoneById.set(id, overZone)
  options.tableApi().setColumnPinning?.({
    start: options.committed.filter((id) => zoneById.get(id) === 'start'),
    end: options.committed.filter((id) => zoneById.get(id) === 'end'),
  })
}

export interface ResolvePanelDragOverlayOptions {
  snapshot: { dragging: boolean; activeId: string | null }
  panelModel: () => { groupsByKey: ReadonlyMap<string, PanelGroup> }
  columnById: () => Map<string, PanelColumn>
  showCheckbox: () => boolean
}

/** 拖拽浮层内容：分组显示分组标题 + 可见计数，叶列显示列名。 */
export function resolvePanelDragOverlay(
  options: ResolvePanelDragOverlayOptions,
): { label: string; count: string | undefined } | undefined {
  const { snapshot } = options
  if (!snapshot.dragging || snapshot.activeId == null) return undefined
  const activeKey = String(snapshot.activeId)
  const isGroupActive = isGroupKey(activeKey)
  const activeGroup = isGroupActive ? options.panelModel().groupsByKey.get(activeKey) : undefined
  const activeColumn = isGroupActive ? undefined : options.columnById().get(activeKey)
  const label = isGroupActive
    ? (activeGroup?.label ?? activeKey.slice(GROUP_KEY_PREFIX.length))
    : (activeColumn?.id ?? activeKey)
  const count = activeGroup
    ? `${activeGroup.columns.filter(isColumnVisible).length}/${activeGroup.columns.length}`
    : undefined
  return { label, count: options.showCheckbox() ? count : undefined }
}
