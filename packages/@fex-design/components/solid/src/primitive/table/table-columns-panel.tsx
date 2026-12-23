import type { RowData, TableFeatures } from '@tanstack/table-core'
import type { SolidTable } from '@tanstack/solid-table'
import { setColumnsVisibility, showAllColumns } from '@fex-design/core/table/column-visibility-model'
import type { TreeKey } from '@fex-design/core/tree/types'
import type {
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
  SortableDropEvent,
} from '@fex-design/core/sortable/types'
import { SearchIcon } from '@fex-design/solid/icons/search'
import { checkFeature, expansionFeature, TreeRoot, TreeViewport } from '@fex-design/solid/primitive/tree'
import { useSortable, type UseSortableOptions } from '../sortable'
import { cn } from '@fex-design/utils'
import { createEffect, createMemo, createSignal, For, Show, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { InputControl, InputPrefix, InputRoot } from '../input'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import {
  buildPanelModel,
  buildSortableSlots,
  expandSlotOrder,
  getGroupLabel,
  getRootGroup,
  isGroupKey,
  type PanelTreeNode,
} from './table-columns-panel-model'
import { applyPanelColumnDrop, resolvePanelDragOverlay } from './table-columns-panel-dnd'
import { TableColumnsPanelItem } from './table-columns-panel-item'
import { PanelColumnsDragOverlay } from './table-columns-panel-overlay'

type PanelColumn = Record<string, any>

export interface TableColumnsPanelProps<TFeatures extends TableFeatures, TData extends RowData> {
  table: SolidTable<TFeatures, TData>
  trigger?: JSX.Element
  className?: string | undefined
  title?: JSX.Element
  searchPlaceholder?: string | undefined
  /** 显示每行的显隐勾选框，默认 true。纯排序场景可以关掉。 */
  showCheckbox?: boolean | undefined
  /** 显示每行的拖拽把手，默认 true。关掉后整行仍可拖拽。 */
  showHandle?: boolean | undefined
  /** 是否允许面板内拖拽排序，默认 true。纯显隐场景传 false，把手和 Reset order 都不会渲染。 */
  enableReorder?: boolean | undefined
  canDrop?: UseSortableOptions<string[]>['canDrop']
  onChange?: ((columnOrder: string[]) => void) | undefined
  onDragStart?: ((event: SortableDragStartEvent<string[]>) => void) | undefined
  onDragMove?: ((event: SortableDragMoveEvent<string[]>) => void) | undefined
  onDragOver?: ((event: SortableDragOverEvent<string[]>) => void) | undefined
  onDragEnd?: ((event: SortableDragEndEvent<string[]>) => void) | undefined
  onDragCancel?: ((event: SortableDragCancelEvent<string[]>) => void) | undefined
}

export function TableColumnsPanel<TFeatures extends TableFeatures, TData extends RowData>(
  props: TableColumnsPanelProps<TFeatures, TData>,
) {
  const [local] = splitProps(props, [
    'table',
    'trigger',
    'className',
    'title',
    'searchPlaceholder',
    'showCheckbox',
    'showHandle',
    'enableReorder',
    'canDrop',
    'onChange',
    'onDragStart',
    'onDragMove',
    'onDragOver',
    'onDragEnd',
    'onDragCancel',
  ])
  const tableApi = () => local.table as any
  const enableReorder = () => local.enableReorder !== false
  const showCheckbox = () => local.showCheckbox !== false
  const showHandle = () => local.showHandle !== false

  const [search, setSearch] = createSignal('')
  // 面板必须列出全部列（含已隐藏列），否则取消勾选后该列从列表消失，用户无法再勾回来。
  const columns = createMemo(() => tableApi().getAllLeafColumns() as PanelColumn[])
  const columnIds = createMemo(() => columns().map((column) => column.id))
  const columnById = createMemo(
    () => new Map(columns().map((column) => [column.id as string, column] as const)),
  )
  const rootGroupIdByLeaf = createMemo(() => {
    const map = new Map<string, string | undefined>()
    for (const column of columns()) map.set(column.id, getRootGroup(column)?.id)
    return map
  })
  const labelByGroupId = createMemo(() => {
    const map = new Map<string, string>()
    for (const column of columns()) {
      const root = getRootGroup(column)
      if (root && !map.has(root.id)) map.set(root.id, getGroupLabel(root))
    }
    return map
  })
  // Sortable 的 items 是「槽位」序列：分组槽在前、叶列槽跟随，未分组列就是顶层叶列槽。
  const sortableSlots = createMemo(() => buildSortableSlots(columnIds(), rootGroupIdByLeaf()))

  // onChange / onDrop 触发时拖拽还没结束（onChange 先于 onDragEnd 发出），
  // 用 signal 记住 active 是分组还是叶列，展开槽位顺序时二者归属语义不同。
  const [activeGroupFlag, setActiveGroupFlag] = createSignal(false)

  function handleSortableChange(nextSlots: string[]) {
    const order = expandSlotOrder(nextSlots, rootGroupIdByLeaf(), activeGroupFlag())
    tableApi().setColumnOrder?.(order)
    local.onChange?.(order)
  }

  function handleSortableDrop(event: SortableDropEvent<string[]>) {
    const committed = expandSlotOrder(event.previewItems, rootGroupIdByLeaf(), activeGroupFlag())
    applyPanelColumnDrop({
      tableApi,
      columns,
      columnById,
      rootGroupIdByLeaf,
      committed,
      event,
    })
  }

  const sortable = useSortable<string[]>(() => ({
    items: sortableSlots(),
    axis: 'y',
    reorderMode: 'insert',
    onDragStart: (event) => {
      setActiveGroupFlag(isGroupKey(String(event.active.id)))
      local.onDragStart?.(event)
    },
    onDragMove: (event) => local.onDragMove?.(event),
    onDragOver: (event) => local.onDragOver?.(event),
    canDrop: (context) => local.canDrop?.(context) ?? true,
    onChange: handleSortableChange,
    onDrop: handleSortableDrop,
    onDragEnd: (event) => {
      setActiveGroupFlag(false)
      local.onDragEnd?.(event)
    },
    onDragCancel: (event) => {
      setActiveGroupFlag(false)
      local.onDragCancel?.(event)
    },
  }))

  const visibleColumns = createMemo(() =>
    columns().filter((column) => column.id.toLowerCase().includes(search().toLowerCase())),
  )
  const previewSlots = createMemo(() =>
    enableReorder() ? (sortable.previewItems() as string[]) : columnIds(),
  )
  // 面板树模型：分组槽决定分组顺序；叶列归属跟随当前拖拽的是分组还是叶列。
  const panelModel = createMemo(() =>
    buildPanelModel({
      previewSlots: previewSlots(),
      columnIds: columnIds(),
      columnById: columnById(),
      rootGroupIdByLeaf: rootGroupIdByLeaf(),
      labelByGroupId: labelByGroupId(),
      visibleColumns: visibleColumns(),
      activeIsGroup: activeGroupFlag(),
    }),
  )

  const treeFeatures = [
    expansionFeature<PanelTreeNode>(),
    checkFeature<PanelTreeNode>({ mode: 'cascade' }),
  ]
  const [expandedKeys, setExpandedKeys] = createSignal<readonly TreeKey[]>([])
  const groupKeys = createMemo(() =>
    panelModel()
      .treeData.filter((node) => node.children)
      .map((node) => String(node.key)),
  )
  // 搜索结果变化时补进新分组，保留用户手动折叠状态。
  createEffect(() => {
    const keys = groupKeys()
    setExpandedKeys((previous) => {
      const known = new Set(keys)
      const retained = previous.filter((key) => known.has(String(key)))
      const missing = keys.filter((key) => !retained.some((existing) => String(existing) === key))
      if (missing.length === 0 && retained.length === previous.length) return previous
      return missing.length ? [...retained, ...missing] : retained
    })
  })

  // Tree 的勾选是级联的：checkedKeys 里包含被勾选的叶列，写回 TanStack 的显隐状态即可。
  // 只更新树里实际出现的列，搜索过滤掉的列保持原状。
  const handleCheckedKeysChange = (keys: readonly TreeKey[]) => {
    const checked = new Set(keys.map(String))
    const model = panelModel()
    const represented: PanelColumn[] = []
    for (const group of model.groupsByKey.values()) represented.push(...group.columns)
    for (const node of model.treeData) {
      if (!node.children) {
        const column = columnById().get(String(node.key))
        if (column) represented.push(column)
      }
    }
    const visibility: Record<string, boolean> = {}
    for (const column of represented) {
      visibility[column.id] = checked.has(column.id)
    }
    setColumnsVisibility(tableApi(), visibility)
  }

  const dragOverlay = createMemo(() => {
    if (!enableReorder()) return undefined
    return resolvePanelDragOverlay({
      snapshot: sortable.snapshot(),
      panelModel,
      columnById,
      showCheckbox,
    })
  })

  const placeholder = () =>
    local.searchPlaceholder === undefined ? 'Search columns…' : local.searchPlaceholder

  return (
    <Popover placement="bottomLeft">
      <PopoverTrigger>
        {(slot) => (
          <Button
            {...slot.props}
            ref={slot.ref}
            type="button"
            variant="outlined"
            class={cn('rounded border-border px-2 py-1.5 text-sm', local.className)}
          >
            {local.trigger === undefined ? 'Columns' : local.trigger}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent class="w-72 p-2">
        <div class="mb-2 text-sm font-medium">{local.title === undefined ? 'Columns' : local.title}</div>
        <InputRoot value={search()} onChange={(value) => setSearch(value)} class="mb-2">
          <InputPrefix>
            <SearchIcon class="size-4 text-muted-foreground" aria-hidden="true" />
          </InputPrefix>
          <InputControl placeholder={placeholder()} aria-label={placeholder()} />
        </InputRoot>
        <div {...sortable.getContainerProps()} class="max-h-64 overflow-y-auto">
          <TreeRoot
            options={() => ({
              treeData: panelModel().treeData,
              features: treeFeatures,
              expandedKeys: expandedKeys(),
              onExpandedKeysChange: setExpandedKeys,
              checkedKeys: panelModel().checkedKeys,
              onCheckedKeysChange: handleCheckedKeysChange,
            })}
          >
            <TreeViewport>
              {(item) => (
                <TableColumnsPanelItem
                  item={item}
                  groupsByKey={panelModel().groupsByKey}
                  enableReorder={enableReorder()}
                  showCheckbox={showCheckbox()}
                  showHandle={showHandle()}
                  sortable={sortable}
                />
              )}
            </TreeViewport>
          </TreeRoot>
        </div>
        <Show when={showCheckbox() || enableReorder()}>
          <div class="mt-2 flex justify-between border-t border-border pt-2 text-xs">
            <Show when={showCheckbox()}>
              <Button
                type="button"
                variant="text"
                class="text-muted-foreground hover:text-foreground"
                onClick={() => showAllColumns(tableApi())}
              >
                Show all
              </Button>
            </Show>
            <Show when={enableReorder()}>
              <Button
                type="button"
                variant="text"
                class="text-muted-foreground hover:text-foreground"
                onClick={() => tableApi().resetColumnOrder?.()}
              >
                Reset order
              </Button>
            </Show>
          </div>
        </Show>
        <Show when={dragOverlay()}>
          {(overlay) => (
            <PanelColumnsDragOverlay
              label={overlay().label}
              count={overlay().count}
              style={sortable.getOverlayStyle()}
            />
          )}
        </Show>
      </PopoverContent>
    </Popover>
  )
}
