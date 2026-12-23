import { sortableOverlayClassName } from '@fex-design/components-styles/sortable'
import {
  canToggleVisibility,
  isColumnVisible,
  setColumnsVisibility,
  showAllColumns,
} from '@fex-design/core/table/column-visibility-model'
import { cn } from '@fex-design/utils'
import type { ReactTable } from '@tanstack/react-table'
import type { RowData, TableFeatures } from '@tanstack/react-table'
import type {
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
} from '@fex-design/core/sortable/types'
import type { UseSortableOptions } from '@fex-design/react/primitive/sortable'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { GripVerticalIcon } from '@fex-design/react/icons/grip-vertical'
import { SearchIcon } from '@fex-design/react/icons/search'
import { SortableHandle, useSortable } from '@fex-design/react/primitive/sortable'
import {
  checkFeature,
  expansionFeature,
  TreeCheckbox,
  TreeItem,
  TreeRoot,
  TreeTitle,
  TreeTrigger,
  TreeViewport,
  type TreeKey,
} from '@fex-design/react/primitive/tree'
import { Button } from '../button'
import { InputControl, InputPrefix, InputRoot } from '../input'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'

type PanelTreeNode = Record<string, unknown> & {
  key: string
  title: string
  children?: PanelTreeNode[]
  disableCheckbox?: boolean
}

const GROUP_KEY_PREFIX = 'group:'

function isGroupKey(key: string) {
  return key.startsWith(GROUP_KEY_PREFIX)
}

export interface TableColumnsPanelProps<TFeatures extends TableFeatures, TData extends RowData> {
  table: ReactTable<TFeatures, TData, unknown>
  trigger?: ReactNode
  className?: string
  title?: ReactNode
  searchPlaceholder?: string
  /** 显示每行的显隐勾选框，默认 true。纯排序场景可以关掉。 */
  showCheckbox?: boolean
  /** 显示每行的拖拽把手，默认 true。关掉后整行仍可拖拽。 */
  showHandle?: boolean
  /** 是否允许面板内拖拽排序，默认 true。纯显隐场景传 false，把手和 Reset order 都不会渲染。 */
  enableReorder?: boolean
  canDrop?: UseSortableOptions<string[]>['canDrop']
  onChange?: (columnOrder: string[]) => void
  onDragStart?: (event: SortableDragStartEvent<string[]>) => void
  onDragMove?: (event: SortableDragMoveEvent<string[]>) => void
  onDragOver?: (event: SortableDragOverEvent<string[]>) => void
  onDragEnd?: (event: SortableDragEndEvent<string[]>) => void
  onDragCancel?: (event: SortableDragCancelEvent<string[]>) => void
}

interface PanelGroup {
  id: string
  label: string
  columns: any[]
}

export function TableColumnsPanel<TFeatures extends TableFeatures, TData extends RowData>({
  table,
  trigger = 'Columns',
  className,
  title = 'Columns',
  searchPlaceholder = 'Search columns…',
  showCheckbox = true,
  showHandle = true,
  enableReorder = true,
  canDrop,
  onChange,
  onDragStart,
  onDragMove,
  onDragOver,
  onDragEnd,
  onDragCancel,
}: TableColumnsPanelProps<TFeatures, TData>) {
  const [search, setSearch] = useState('')
  const tableApi = table as any
  // 面板必须列出全部列（含已隐藏列），否则取消勾选后该列从列表消失，用户无法再勾回来。
  const columns = table.getAllLeafColumns()
  const columnIds = useMemo(() => columns.map((column) => column.id), [columns])
  const columnById = useMemo(
    () => new Map(columns.map((column) => [column.id, column])),
    [columns],
  )
  const rootGroupIdByLeaf = useMemo(() => {
    const map = new Map<string, string | undefined>()
    for (const column of columns) map.set(column.id, getRootGroup(column)?.id)
    return map
  }, [columnById])
  const labelByGroupId = useMemo(() => {
    const map = new Map<string, string>()
    for (const column of columns) {
      const root = getRootGroup(column)
      if (root && !map.has(root.id)) map.set(root.id, getGroupLabel(root))
    }
    return map
  }, [columnById])

  // Sortable 的 items 是「槽位」序列：分组槽在前、叶列槽跟随，未分组列就是顶层叶列槽。
  // 分组槽也参与拖拽：拖分组 = 整组移动；拖叶列 = 单列移动（可落进别的分组）。
  const sortableSlots = useMemo(() => {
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
  }, [columnIds, rootGroupIdByLeaf])

  // onChange / onDrop 触发时拖拽还没结束（onChange 先于 onDragEnd 发出），
  // 用 ref 记住 active 是分组还是叶列，展开槽位顺序时二者归属语义不同。
  const activeIsGroupRef = useRef(false)

  const sortable = useSortable<string[]>({
    items: sortableSlots,
    axis: 'y',
    reorderMode: 'insert',
    onDragStart: (event) => {
      activeIsGroupRef.current = isGroupKey(String(event.active.id))
      onDragStart?.(event)
    },
    onDragMove,
    onDragOver,
    canDrop: (context) => canDrop?.(context) ?? true,
    onChange: (nextSlots) => {
      const order = expandSlotOrder(nextSlots, rootGroupIdByLeaf, activeIsGroupRef.current)
      tableApi.setColumnOrder?.(order)
      onChange?.(order)
    },
    onDrop: (event) => {
      const committed = expandSlotOrder(
        event.previewItems,
        rootGroupIdByLeaf,
        activeIsGroupRef.current,
      )
      // v9 的 start/end 区按 columnPinning 数组渲染，跨区落点必须改写归属，
      // 否则列会被渲染抽回原区。拖分组时整组的列一起换区。
      const pinning = tableApi.state?.columnPinning as
        | { start: string[]; end: string[] }
        | undefined
      const overColumn = event.over ? columnById.get(String(event.over.id)) : undefined
      if (pinning && overColumn) {
        const activeId = String(event.active.id)
        const activeGroupId = isGroupKey(activeId) ? activeId.slice(GROUP_KEY_PREFIX.length) : null
        const activeIds = activeGroupId
          ? committed.filter((id) => rootGroupIdByLeaf.get(id) === activeGroupId)
          : [activeId]
        const zoneById = new Map(columns.map((column) => [column.id, getColumnZone(column)]))
        const overZone = getColumnZone(overColumn)
        for (const id of activeIds) zoneById.set(id, overZone)
        tableApi.setColumnPinning?.({
          start: committed.filter((id) => zoneById.get(id) === 'start'),
          end: committed.filter((id) => zoneById.get(id) === 'end'),
        })
      }
    },
    onDragEnd: (event) => {
      activeIsGroupRef.current = false
      onDragEnd?.(event)
    },
    onDragCancel: (event) => {
      activeIsGroupRef.current = false
      onDragCancel?.(event)
    },
  })

  const visibleColumns = useMemo(
    () => columns.filter((column) => column.id.toLowerCase().includes(search.toLowerCase())),
    [columns, search],
  )
  const previewSlots = enableReorder ? (sortable.previewItems as string[]) : columnIds
  // Tree 是外部 store：options 里每个数组都必须按内容稳定，否则 updateOptions 每次 render 都发布快照，
  // 触发 React 无限更新。这里用签名把“顺序/可见性/拖拽对象类型没变”的 render 挡在 useMemo 之外。
  const modelSignature = [
    enableReorder && typeof sortable.activeId === 'string' && isGroupKey(sortable.activeId)
      ? 'group'
      : 'leaf',
    previewSlots.join('\u0000'),
    columns.map((column) => (isColumnVisible(column) ? '1' : '0')).join(''),
    search,
  ].join('\u0001')

  // 面板树模型：分组槽决定分组顺序；叶列归属——
  // - 拖的是分组：按列自身归属，整块跟随分组槽位；
  // - 拖的是叶列 / 空闲：按「最近的分组槽位」归属（ag-grid：列落进哪个分组就属于哪个分组）。
  const panelModel = useMemo(() => {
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
    const nodeSequence: ({ type: 'group'; key: string } | { type: 'leaf'; key: string; column: any })[] =
      []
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
      if (sortable.activeId && isGroupKey(String(sortable.activeId))) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelSignature, columnById, rootGroupIdByLeaf, labelByGroupId, visibleColumns])

  const { treeData, groupsByKey, checkedKeys } = panelModel

  const treeFeatures = useMemo(
    () => [expansionFeature<PanelTreeNode>(), checkFeature<PanelTreeNode>({ mode: 'cascade' })],
    [],
  )

  // 用组件库的 Tree 表达“分组 → 列”的父子关系；搜索结果变化时补进新分组，保留用户手动折叠状态。
  const groupKeys = useMemo(
    () => treeData.filter((node) => node.children).map((node) => String(node.key)),
    [treeData],
  )
  const [expandedKeys, setExpandedKeys] = useState<readonly TreeKey[]>([])
  useEffect(() => {
    setExpandedKeys((previous) => {
      const known = new Set(groupKeys)
      const retained = previous.filter((key) => known.has(String(key)))
      const missing = groupKeys.filter(
        (key) => !retained.some((existing) => String(existing) === key),
      )
      return missing.length ? [...retained, ...missing] : retained
    })
  }, [groupKeys])

  // Tree 的勾选是级联的：checkedKeys 里包含被勾选的叶列，写回 TanStack 的显隐状态即可。
  // 只更新树里实际出现的列，搜索过滤掉的列保持原状。
  const handleCheckedKeysChange = (keys: readonly TreeKey[]) => {
    const checked = new Set(keys.map(String))
    const represented: any[] = []
    for (const group of groupsByKey.values()) represented.push(...group.columns)
    for (const node of treeData) {
      if (!node.children) represented.push(columnById.get(String(node.key)))
    }
    const visibility: Record<string, boolean> = {}
    for (const column of represented) {
      if (!column) continue
      visibility[column.id] = checked.has(column.id)
    }
    setColumnsVisibility(tableApi, visibility)
  }

  // 拖拽浮层内容：分组显示分组标题 + 可见计数，叶列显示列名。
  const renderDragOverlay = (activeKey: string) => {
    const isGroupActive = isGroupKey(activeKey)
    const activeGroup = isGroupActive ? groupsByKey.get(activeKey) : undefined
    const activeColumn = isGroupActive ? undefined : columnById.get(activeKey)
    const label = isGroupActive
      ? (activeGroup?.label ?? activeKey.slice(GROUP_KEY_PREFIX.length))
      : (activeColumn?.id ?? activeKey)
    const count = activeGroup
      ? `${activeGroup.columns.filter(isColumnVisible).length}/${activeGroup.columns.length}`
      : undefined
    return (
      <PanelColumnsDragOverlay
        label={label}
        count={showCheckbox ? count : undefined}
        style={sortable.getOverlayStyle() as CSSProperties}
      />
    )
  }

  return (
    <Popover placement="bottomLeft">
      <PopoverTrigger>
        {(props) => (
          <Button
            {...(props as any)}
            type="button"
            variant="outlined"
            className={cn('rounded border-border px-2 py-1.5 text-sm', className)}
          >
            {trigger}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2">
        <div className="mb-2 text-sm font-medium">{title}</div>
        <InputRoot value={search} onChange={(value) => setSearch(value)} className="mb-2">
          <InputPrefix>
            <SearchIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          </InputPrefix>
          <InputControl placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
        </InputRoot>
        <div {...sortable.getContainerProps()} className="max-h-64 overflow-y-auto">
          <TreeRoot
            options={{
              treeData,
              features: treeFeatures,
              expandedKeys,
              onExpandedKeysChange: setExpandedKeys,
              checkedKeys,
              onCheckedKeysChange: handleCheckedKeysChange,
            }}
          >
            <TreeViewport>
              {(item) => (
                <TreeItem key={item.key} itemKey={item.key}>
                  {(state) => {
                    const itemKey = String(item.key)
                    const isGroup = !item.isLeaf
                    const sortProps = enableReorder
                      ? sortable.getItemProps(itemKey)
                      : undefined
                    const group = groupsByKey.get(itemKey)
                    const visibleCount = group?.columns.filter(isColumnVisible).length ?? 0
                    return (
                      <div
                        {...state.itemProps}
                        {...sortProps}
                        className={cn(state.itemProps.className, 'pr-1')}
                        style={{ ...state.itemProps.style, ...sortProps?.style }}
                      >
                        {enableReorder && showHandle && (
                          <SortableHandle
                            {...(sortable.getHandleProps(itemKey) as any)}
                            variant="text"
                            aria-label={isGroup ? `Drag ${item.title}` : `Drag ${itemKey}`}
                            className="inline-grid size-5 shrink-0 place-items-center p-0 text-muted-foreground"
                          >
                            <GripVerticalIcon className="size-3.5" aria-hidden="true" />
                          </SortableHandle>
                        )}
                        {isGroup && <TreeTrigger itemKey={item.key} />}
                        {showCheckbox && (
                          <TreeCheckbox
                            itemKey={item.key}
                            aria-label={isGroup ? `Toggle ${item.title}` : `Toggle ${itemKey}`}
                          />
                        )}
                        <TreeTitle className="min-w-0 flex-1 truncate text-sm">
                          {String(item.title)}
                        </TreeTitle>
                        {showCheckbox && group && (
                          <span className="ml-auto text-[10px] tabular-nums text-muted-foreground">
                            {visibleCount}/{group.columns.length}
                          </span>
                        )}
                      </div>
                    )
                  }}
                </TreeItem>
              )}
            </TreeViewport>
          </TreeRoot>
        </div>
        {(showCheckbox || enableReorder) && (
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-xs">
            {showCheckbox && (
              <Button
                type="button"
                variant="text"
                className="text-muted-foreground hover:text-foreground"
                onClick={() => showAllColumns(tableApi)}
              >
                Show all
              </Button>
            )}
            {enableReorder && (
              <Button
                type="button"
                variant="text"
                className="text-muted-foreground hover:text-foreground"
                onClick={() => tableApi.resetColumnOrder?.()}
              >
                Reset order
              </Button>
            )}
          </div>
        )}
        {enableReorder && sortable.dragging && sortable.activeId != null
          ? renderDragOverlay(String(sortable.activeId))
          : null}
      </PopoverContent>
    </Popover>
  )
}

/** 拖拽跟随鼠标的浮层：portal 到 body，宽度取自 sortable 测得的活动行真实宽度。 */
function PanelColumnsDragOverlay({
  label,
  count,
  style,
}: {
  label: string
  count?: string | undefined
  style: CSSProperties
}) {
    return createPortal(
      <div
        data-slot="table-columns-panel-overlay"
        className={cn(sortableOverlayClassName, 'flex items-center gap-2 px-2 py-1.5 text-sm')}
        style={{
          ...style,
          // overlayStyle 的宽高来自起拖时把手元素的矩形（core 以 pointerdown currentTarget 计），
          // 只有 20px；面板浮层是整行克隆，改成内容自适应宽度。
          width: 'auto',
          height: 'auto',
        }}
      >
        <GripVerticalIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {count && (
          <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">{count}</span>
        )}
      </div>,
      document.body,
    )
}

/** 列的顶层分组；无分组的叶列返回 undefined。 */
function getRootGroup(column: any) {
  let root = column?.parent
  let current = root
  while (current?.parent) {
    current = current.parent
    root = current
  }
  return root
}

function getGroupLabel(group: any) {
  const header = group?.columnDef?.header
  if (typeof header === 'string') return header
  const metaLabel = group?.columnDef?.meta?.label
  if (typeof metaLabel === 'string') return metaLabel
  return group?.id ?? 'Columns'
}

function getColumnZone(column: any): 'start' | 'center' | 'end' {
  const pinned = (column as any).getIsPinned?.()
  return pinned === 'start' || pinned === 'end' ? pinned : 'center'
}

/**
 * 把面板槽位顺序（分组槽 + 叶列槽）展开成 TanStack 的叶列 columnOrder。
 * 叶列归属：
 * - 拖的是分组（activeIsGroup）：按列自身的顶层分组归属，整块跟随分组槽位；
 * - 拖的是叶列：按「最近的分组槽位」归属（ag-grid：列落进哪个分组就属于哪个分组）。
 */
function expandSlotOrder(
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
