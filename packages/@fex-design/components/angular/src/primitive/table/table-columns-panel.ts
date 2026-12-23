import { NgTemplateOutlet } from '@angular/common'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  input,
  output,
  signal,
  TemplateRef,
  untracked,
} from '@angular/core'
import type { RowData, Table, TableFeatures } from '@tanstack/angular-table'
import type {
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
  SortableDropContext,
  SortableDropEvent,
} from '@fex-design/core/sortable/types'
import type { SortableContextValue } from '@fex-design/angular/primitive/sortable'
import {
  checkFeature,
  expansionFeature,
  TreeCheckbox,
  TreeItem,
  TreeRoot,
  TreeTitle,
  TreeTrigger,
  TreeViewport,
} from '@fex-design/angular/primitive/tree'
import type { TreeKey, TreeOptions } from '@fex-design/core/tree/types'
import {
  SortableHandle,
  SortableItem,
  SortableRegion,
  SORTABLE_CONTEXT,
} from '@fex-design/angular/primitive/sortable'
import { GripVerticalIcon } from '@fex-design/angular/icons/grip-vertical'
import { SearchIcon } from '@fex-design/angular/icons/search'
import { Button } from '@fex-design/angular/primitive/button'
import { InputControl, InputPrefix, InputRoot } from '@fex-design/angular/primitive/input'
import {
  Popover,
  PopoverContent,
  PopoverPortal,
  PopoverTrigger,
} from '@fex-design/angular/primitive/popover'
import {
  isColumnVisible,
  setColumnsVisibility,
  showAllColumns,
} from '@fex-design/core/table/column-visibility-model'
import { cn } from '@fex-design/utils'
import {
  commitPanelDropPinning,
  getPanelOverlayCount,
  getPanelOverlayLabel,
} from './helpers/table-columns-panel-drop'
import {
  buildPanelModel,
  buildSortableSlots,
  buildVisibilityUpdate,
  expandSlotOrder,
  getGroupLabel,
  getRootGroup,
  isGroupKey,
  reconcileExpandedKeys,
  type PanelTreeNode,
} from './helpers/table-columns-panel-model'
import {
  buildPanelTreeOptions,
  getPanelDragLabel,
  getPanelToggleLabel,
} from './helpers/table-columns-panel-tree'
import { createTableDndBinding } from './helpers/table-sortable-binding'
import { TableColumnsPanelOverlay } from './table-columns-panel-overlay'
import type { TableColumnsPanelProps } from './table-columns-panel-types'

export type { TableColumnsPanelProps } from './table-columns-panel-types'

function splitTextOrTemplate(value: string | TemplateRef<unknown>) {
  return value instanceof TemplateRef
    ? { template: value, text: undefined }
    : { template: undefined, text: value }
}

@Component({
  selector: 'span[tableColumnsPanel]',
  standalone: true,
  exportAs: 'tableColumnsPanel',
  providers: [{ provide: SORTABLE_CONTEXT, useExisting: forwardRef(() => TableColumnsPanel) }],
  imports: [
    NgTemplateOutlet,
    Popover,
    PopoverTrigger,
    PopoverPortal,
    PopoverContent,
    Button,
    InputRoot,
    InputPrefix,
    InputControl,
    SearchIcon,
    GripVerticalIcon,
    TreeRoot,
    TreeViewport,
    TreeItem,
    TreeTrigger,
    TreeTitle,
    TreeCheckbox,
    SortableRegion,
    SortableItem,
    SortableHandle,
    TableColumnsPanelOverlay,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-columns-panel.html',
})
export class TableColumnsPanel<
    TFeatures extends TableFeatures = TableFeatures,
    TData extends RowData = RowData,
  >
  implements SortableContextValue<string[]>
{
  readonly table = input.required<Table<TFeatures, TData>>()
  readonly trigger = input<string | TemplateRef<unknown>>('Columns')
  readonly class = input<string>()
  readonly title = input<string | TemplateRef<unknown>>('Columns')
  readonly searchPlaceholder = input('Search columns…')
  readonly showCheckbox = input(true, { transform: booleanAttribute })
  readonly showHandle = input(true, { transform: booleanAttribute })
  readonly enableReorder = input(true, { transform: booleanAttribute })
  readonly canDrop = input<((context: SortableDropContext<string[]>) => boolean) | undefined>()

  /** 列顺序提交（面板槽位展开后的叶列顺序）。 */
  readonly change = output<string[]>()
  readonly dragStart = output<SortableDragStartEvent<string[]>>()
  readonly dragMove = output<SortableDragMoveEvent<string[]>>()
  readonly dragOver = output<SortableDragOverEvent<string[]>>()
  readonly dragEnd = output<SortableDragEndEvent<string[]>>()
  readonly dragCancel = output<SortableDragCancelEvent<string[]>>()

  protected readonly search = signal('')
  protected readonly expandedKeys = signal<readonly TreeKey[]>([])
  private activeIsGroup = false
  private readonly treeFeatures = [
    expansionFeature<PanelTreeNode>(),
    checkFeature<PanelTreeNode>({ mode: 'cascade' }),
  ]

  private readonly columns = computed(() => this.table().getAllLeafColumns() as any[])
  private readonly columnIds = computed(() => this.columns().map((column) => column.id as string))
  private readonly columnById = computed(
    () => new Map(this.columns().map((column) => [column.id as string, column])),
  )
  private readonly rootGroupIdByLeaf = computed(() => {
    const map = new Map<string, string | undefined>()
    for (const column of this.columns()) map.set(column.id, getRootGroup(column)?.id)
    return map
  })
  private readonly labelByGroupId = computed(() => {
    const map = new Map<string, string>()
    for (const column of this.columns()) {
      const root = getRootGroup(column)
      if (root && !map.has(root.id)) map.set(root.id, getGroupLabel(root))
    }
    return map
  })
  private readonly sortableSlots = computed(() =>
    buildSortableSlots(this.columnIds(), this.rootGroupIdByLeaf()),
  )
  private readonly dnd = createTableDndBinding<string[]>(() => ({
    items: this.sortableSlots(),
    controllerOptions: {
      items: this.sortableSlots(),
      axis: 'y',
      reorderMode: 'insert',
      onDragStart: (event) => {
        this.activeIsGroup = isGroupKey(String(event.active.id))
        this.dragStart.emit(event)
      },
      onDragMove: (event) => this.dragMove.emit(event),
      onDragOver: (event) => this.dragOver.emit(event),
      canDrop: (context) => this.canDrop()?.(context) ?? true,
      onChange: (nextSlots) => {
        const order = expandSlotOrder(nextSlots, this.rootGroupIdByLeaf(), this.activeIsGroup)
        ;(this.table() as any).setColumnOrder?.(order)
        this.change.emit(order)
      },
      onDrop: (event: SortableDropEvent<string[]>) =>
        commitPanelDropPinning(event, {
          columns: this.columns(),
          rootGroupIdByLeaf: this.rootGroupIdByLeaf(),
          activeIsGroup: this.activeIsGroup,
          table: this.table() as any,
        }),
      onDragEnd: (event) => {
        this.activeIsGroup = false
        this.dragEnd.emit(event)
      },
      onDragCancel: (event) => {
        this.activeIsGroup = false
        this.dragCancel.emit(event)
      },
    },
  }))

  readonly containerId = this.dnd.containerId
  readonly snapshot = this.dnd.snapshot
  readonly previewItems = this.dnd.previewItems
  readonly syncOptions = this.dnd.syncOptions
  readonly startDrag = this.dnd.startDrag
  readonly registerContainer = this.dnd.registerContainer
  readonly registerItem = this.dnd.registerItem
  readonly registerHandle = this.dnd.registerHandle
  readonly registerMotionTarget = this.dnd.registerMotionTarget
  readonly getItemStyle = this.dnd.getItemStyle
  readonly getItemState = this.dnd.getItemState
  readonly getOverlayStyle = this.dnd.getOverlayStyle
  readonly cancelDrag = this.dnd.cancelDrag

  protected readonly visibleColumns = computed(() => {
    const keyword = this.search().toLowerCase()
    return this.columns().filter((column) => column.id.toLowerCase().includes(keyword))
  })
  private readonly previewSlots = computed<string[]>(() =>
    this.enableReorder() ? (this.dnd.previewItems() as string[]) : this.columnIds(),
  )
  protected readonly model = computed(() =>
    buildPanelModel({
      previewSlots: this.previewSlots(),
      activeId: this.dnd.activeId(),
      columns: this.columns(),
      columnById: this.columnById(),
      visibleColumns: this.visibleColumns(),
      rootGroupIdByLeaf: this.rootGroupIdByLeaf(),
      labelByGroupId: this.labelByGroupId(),
    }),
  )
  private readonly groupKeys = computed(() =>
    this.model()
      .treeData.filter((node) => node.children)
      .map((node) => String(node.key)),
  )
  protected readonly treeOptions = computed<TreeOptions<PanelTreeNode>>(() =>
    buildPanelTreeOptions(this.model(), this.treeFeatures, this.expandedKeys(), {
      onExpandedKeysChange: (keys) => this.expandedKeys.set(keys),
      onCheckedKeysChange: (keys) => {
        const visibility = buildVisibilityUpdate(this.model(), this.columnById(), keys)
        setColumnsVisibility(this.table() as any, visibility)
      },
    }),
  )
  protected readonly triggerClass = computed(() =>
    cn('rounded border-border px-2 py-1.5 text-sm', this.class()),
  )
  protected readonly triggerView = computed(() => splitTextOrTemplate(this.trigger()))
  protected readonly titleView = computed(() => splitTextOrTemplate(this.title()))
  protected readonly overlay = computed(() => {
    const activeId = this.dnd.activeId()
    const visible = this.enableReorder() && this.dnd.dragging() && activeId != null
    const groupsByKey = this.model().groupsByKey
    return {
      visible,
      label: visible ? getPanelOverlayLabel(String(activeId), groupsByKey, this.columnById()) : '',
      count: visible
        ? getPanelOverlayCount(String(activeId), groupsByKey, this.showCheckbox())
        : undefined,
      style: this.dnd.getOverlayStyle(),
    }
  })
  protected readonly dragLabel = getPanelDragLabel
  protected readonly toggleLabel = getPanelToggleLabel
  protected readonly stringKey = (key: TreeKey) => String(key)
  protected readonly visibleCount = (key: string) =>
    this.model()
      .groupsByKey.get(key)
      ?.columns.filter(isColumnVisible).length ?? 0

  constructor() {
    effect(() => {
      const previous = untracked(() => this.expandedKeys())
      const next = reconcileExpandedKeys(previous, this.groupKeys())
      const unchanged =
        next.length === previous.length && next.every((key, index) => key === previous[index])
      if (!unchanged) this.expandedKeys.set(next)
    })
  }

  protected onSearchInput(event: Event) {
    this.search.set((event.target as HTMLInputElement | null)?.value ?? '')
  }
  protected showAll() {
    showAllColumns(this.table() as any)
  }
  protected resetOrder() {
    ;(this.table() as any).resetColumnOrder?.()
  }
}
