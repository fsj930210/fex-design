import type {
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
} from '@fex-design/core/sortable/types'
import { showAllColumns } from '@fex-design/core/table/column-visibility-model'
import { useSortable } from '@fex-design/vue/primitive/sortable'
import type { RowData, Table, TableFeatures } from '@tanstack/vue-table'
import { computed, ref } from 'vue'
import { getTableAtomValue } from './helpers/table-atoms'
import {
  GROUP_KEY_PREFIX,
  buildPanelModel,
  expandSlotOrder,
  getColumnZone,
  getGroupLabel,
  getRootGroup,
  isGroupKey,
} from './table-columns-panel-helpers'
import { useTableColumnsPanelTree } from './use-table-columns-panel-tree'

export interface UseTableColumnsPanelOptions<
  TFeatures extends TableFeatures,
  TData extends RowData,
> {
  table: Table<TFeatures, TData>
  showCheckbox: boolean
  enableReorder: boolean
  canDrop?: ((context: any) => boolean) | undefined
  onChange?: ((columnOrder: string[]) => void) | undefined
  onDragStart?: ((event: SortableDragStartEvent<string[]>) => void) | undefined
  onDragMove?: ((event: SortableDragMoveEvent<string[]>) => void) | undefined
  onDragOver?: ((event: SortableDragOverEvent<string[]>) => void) | undefined
  onDragEnd?: ((event: SortableDragEndEvent<string[]>) => void) | undefined
  onDragCancel?: ((event: SortableDragCancelEvent<string[]>) => void) | undefined
}

/**
 * TableColumnsPanel 的交互/模型逻辑：列索引、分组槽位、Sortable 接线与面板树模型。
 * 面板模板只负责布局与 Tree 部件组合。
 */
export function useTableColumnsPanel<
  TFeatures extends TableFeatures,
  TData extends RowData,
>(props: UseTableColumnsPanelOptions<TFeatures, TData>) {
  const tableApi = () => props.table as any
  const search = ref('')

  // 面板必须列出全部列（含已隐藏列），否则取消勾选后该列从列表消失，用户无法再勾回来。
  const columns = computed(() => props.table.getAllLeafColumns())
  const columnIds = computed(() => columns.value.map((column) => column.id))
  const columnById = computed(() => new Map(columns.value.map((column) => [column.id, column])))
  const rootGroupIdByLeaf = computed(() => {
    const map = new Map<string, string | undefined>()
    for (const column of columns.value) map.set(column.id, getRootGroup(column)?.id)
    return map
  })
  const labelByGroupId = computed(() => {
    const map = new Map<string, string>()
    for (const column of columns.value) {
      const root = getRootGroup(column)
      if (root && !map.has(root.id)) map.set(root.id, getGroupLabel(root))
    }
    return map
  })

  // Sortable 的 items 是「槽位」序列：分组槽在前、叶列槽跟随，未分组列就是顶层叶列槽。
  // 分组槽也参与拖拽：拖分组 = 整组移动；拖叶列 = 单列移动（可落进别的分组）。
  const sortableSlots = computed(() => {
    const slots: string[] = []
    const emittedGroups = new Set<string>()
    for (const id of columnIds.value) {
      const rootId = rootGroupIdByLeaf.value.get(id)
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
  })

  // onChange / onDrop 触发时拖拽还没结束（onChange 先于 onDragEnd 发出），
  // 用标志记住 active 是分组还是叶列，展开槽位顺序时二者归属语义不同。
  let activeIsGroup = false

  const sortable = useSortable<string[]>(() => ({
    items: sortableSlots.value,
    axis: 'y',
    reorderMode: 'insert',
    onDragStart: (event) => {
      activeIsGroup = isGroupKey(String(event.active.id))
      props.onDragStart?.(event)
    },
    onDragMove: (event) => props.onDragMove?.(event),
    onDragOver: (event) => props.onDragOver?.(event),
    canDrop: (context) => props.canDrop?.(context) ?? true,
    onChange: (nextSlots) => {
      const order = expandSlotOrder(nextSlots, rootGroupIdByLeaf.value, activeIsGroup)
      tableApi().setColumnOrder?.(order)
      props.onChange?.(order)
    },
    onDrop: (event) => {
      const committed = expandSlotOrder(event.previewItems, rootGroupIdByLeaf.value, activeIsGroup)
      // v9 的 start/end 区按 columnPinning 数组渲染，跨区落点必须改写归属，
      // 否则列会被渲染抽回原区。拖分组时整组的列一起换区。
      const pinning = getTableAtomValue<{ start: string[]; end: string[] }>(
        tableApi(),
        'columnPinning',
      )
      const overColumn = event.over ? columnById.value.get(String(event.over.id)) : undefined
      if (pinning && overColumn) {
        const activeId = String(event.active.id)
        const activeGroupId = isGroupKey(activeId) ? activeId.slice(GROUP_KEY_PREFIX.length) : null
        const activeIds = activeGroupId
          ? committed.filter((id) => rootGroupIdByLeaf.value.get(id) === activeGroupId)
          : [activeId]
        const zoneById = new Map(columns.value.map((column) => [column.id, getColumnZone(column)]))
        const overZone = getColumnZone(overColumn)
        for (const id of activeIds) zoneById.set(id, overZone)
        tableApi().setColumnPinning?.({
          start: committed.filter((id) => zoneById.get(id) === 'start'),
          end: committed.filter((id) => zoneById.get(id) === 'end'),
        })
      }
    },
    onDragEnd: (event) => {
      activeIsGroup = false
      props.onDragEnd?.(event)
    },
    onDragCancel: (event) => {
      activeIsGroup = false
      props.onDragCancel?.(event)
    },
  }))

  const visibleColumns = computed(() =>
    columns.value.filter((column) => column.id.toLowerCase().includes(search.value.toLowerCase())),
  )
  const previewSlots = computed(() =>
    props.enableReorder ? (sortable.previewItems.value as string[]) : columnIds.value,
  )
  const panelModel = computed(() =>
    buildPanelModel({
      previewSlots: previewSlots.value,
      visibleColumns: visibleColumns.value,
      columnById: columnById.value,
      rootGroupIdByLeaf: rootGroupIdByLeaf.value,
      labelByGroupId: labelByGroupId.value,
      activeId: sortable.activeId.value,
    }),
  )

  const tree = useTableColumnsPanelTree({
    model: panelModel,
    columnById,
    sortable,
    table: props.table as unknown as Table<any, any>,
    enableReorder: () => props.enableReorder,
    showCheckbox: () => props.showCheckbox,
  })

  return {
    search,
    sortable,
    ...tree,
    handleSearchChange: (value: string) => {
      search.value = value
    },
    showAll: () => showAllColumns(tableApi()),
    resetOrder: () => tableApi().resetColumnOrder?.(),
  }
}
