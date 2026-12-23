/**
 * 公共表格渲染：把 TanStack 的 header / cell 渲染成项目 Table 部件，含 pinned、分组表头、
 * pinned 行和空态行。与 React `primitive/table/examples/_table-render.tsx` 对齐：
 * 示例只负责数据与列定义，不重复这套 DOM。
 */
import { NgTemplateOutlet } from '@angular/common'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  TemplateRef,
  viewChild,
} from '@angular/core'
import { FlexRender } from '@fex-design/angular/primitive/table'
import type { TableDensity } from '@fex-design/core/table/density'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import {
  tableEmptyClassName,
  tablePinnedBottomRowEdgeClassName,
  tablePinnedCellClassName,
  tablePinnedEndEdgeClassName,
  tablePinnedHeaderCellClassName,
  tablePinnedHeaderEndEdgeClassName,
  tablePinnedHeaderStartEdgeClassName,
  tablePinnedRowClassName,
  tablePinnedSeamHeaderCellClassName,
  tablePinnedStartEdgeClassName,
  tablePinnedTopRowEdgeClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { mergeStyle, type NativeStyle } from '@fex-design/angular/signals/merge-style'
import {
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableColumnPinStyles,
  getTableHeaderLeafColumns,
  getTableHeaderPinPosition,
  getTableHeaderPinStyles,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableBody,
  TableCell,
  TableColumnMenuContent,
  TableColumnResizeHandle,
  TableFooter,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  type TableColumnMenuAction,
  type TableColumnMenuItem,
  type TableLoadingProps,
  type TableScrollOptions,
  type TableStickyOptions,
} from '@fex-design/angular/primitive/table'
import { ContextMenuContent, ContextMenuRoot } from '@fex-design/angular/primitive/context-menu'
import { PopoverPortal } from '@fex-design/angular/primitive/popover'
import { TableColGroup } from './table-col-group'
import { TableDndTargetDirective, type TableDndTarget } from './table-dnd-target'
import {
  cellTitle,
  usePinnedRowOffsets,
  headerTitle,
} from './table-render-helpers'

/** 渲染管线接受的额外属性：class / style 与 pinned 样式合并，dnd 注册到 Sortable，click 挂到行上。 */
export interface TableRenderAttrs {
  class?: string | undefined
  style?: NativeStyle | undefined
  colSpan?: number | undefined
  click?: ((event: MouseEvent) => void) | undefined
  dnd?: TableDndTarget | undefined
  /** Sortable 拖拽透传：item 注册 / 指针会话 / FLIP 目标（`_table-row-dnd` 系列场景用）。 */
  dataSortableId?: string | undefined
  dataSortableContainerId?: string | undefined
  dataSortableMotionId?: string | undefined
  pointerdown?: ((event: PointerEvent) => void) | undefined
  mousedown?: ((event: MouseEvent) => void) | undefined
  mouseenter?: ((event: MouseEvent) => void) | undefined
  dataSelected?: string | undefined
}

/** 表头右键菜单配置：items / strategies 透传给 TableColumnMenuContent。 */
export interface TableHeaderMenuOptions {
  items?: readonly TableColumnMenuItem<any, any>[] | undefined
  strategies?: Partial<Record<string, TableColumnMenuAction<any, any>>> | undefined
  onOpen?: ((header: any) => void) | undefined
}

export interface TableWrapHeaderContext {
  $implicit: any
  header: any
  table: any
  cell: TemplateRef<any>
  root?: TableExampleHeaderMenu | undefined
}

interface ResolvedAttrs {
  class: string | undefined
  style: NativeStyle | undefined
  colSpan: number | undefined
  click: ((event: MouseEvent) => void) | undefined
  dnd: TableDndTarget | undefined
  dataSortableId: string | undefined
  dataSortableContainerId: string | undefined
  dataSortableMotionId: string | undefined
  pointerdown: ((event: PointerEvent) => void) | undefined
  mousedown: ((event: MouseEvent) => void) | undefined
  mouseenter: ((event: MouseEvent) => void) | undefined
  dataSelected: string | undefined
}

interface TableHeaderGroupLike {
  id: string
  headers: any[]
}

function resolveAttrs(attrs: TableRenderAttrs | undefined): ResolvedAttrs {
  return {
    class: attrs?.class,
    style: attrs?.style,
    colSpan: attrs?.colSpan,
    click: attrs?.click,
    dnd: attrs?.dnd,
    dataSortableId: attrs?.dataSortableId,
    dataSortableContainerId: attrs?.dataSortableContainerId,
    dataSortableMotionId: attrs?.dataSortableMotionId,
    pointerdown: attrs?.pointerdown,
    mousedown: attrs?.mousedown,
    mouseenter: attrs?.mouseenter,
    dataSelected: attrs?.dataSelected,
  }
}

/** 表头右键菜单的打开入口：与 `contextMenuRoot` 同挂在一个 `ng-container` 上，转发事件与 payload。 */
@Directive({
  selector: 'ng-container[tableExampleHeaderMenu]',
  standalone: true,
  exportAs: 'tableExampleHeaderMenu',
})
export class TableExampleHeaderMenu {
  private readonly root = inject(ContextMenuRoot)

  open(event: Event, payload: unknown): void {
    this.root.openFromTrigger(event, payload)
  }
}

interface TableRenderGeometry {
  leafColumns: any[]
  headerGroups: TableHeaderGroupLike[]
  headerClassName: (header: any) => string | undefined
  cellClassName: (column: any) => string | undefined
}

function getTableRenderGeometry(table: any): TableRenderGeometry {
  const leafColumns: any[] = getTableOrderedLeafColumns(table)
  const startLeafColumns: any[] = table.getStartVisibleLeafColumns?.() ?? []
  const centerLeafColumns: any[] = table.getCenterVisibleLeafColumns?.() ?? []
  const endLeafColumns: any[] = table.getEndVisibleLeafColumns?.() ?? []
  const startEdgeId = startLeafColumns[startLeafColumns.length - 1]?.id
  const endEdgeId = endLeafColumns[0]?.id
  // Both seams are the *end* edge of a cell: the last pinned-start column, and the last centre column
  // (which only borders a seam when something is pinned to the end).
  const startSeamId = startLeafColumns.length > 0 ? startEdgeId : undefined
  const endSeamId =
    endLeafColumns.length > 0 ? centerLeafColumns[centerLeafColumns.length - 1]?.id : undefined
  const headerClassName = (header: any): string | undefined => {
    const position = getTableHeaderPinPosition(header)
    const leaves = getTableHeaderLeafColumns(header)
    const lastLeafId = leaves[leaves.length - 1]?.id
    const onSeam = lastLeafId === startSeamId || lastLeafId === endSeamId
    if (!position) return onSeam ? tablePinnedSeamHeaderCellClassName : undefined
    return cn(
      tablePinnedHeaderCellClassName,
      position === 'start' && lastLeafId === startEdgeId
        ? tablePinnedHeaderStartEdgeClassName
        : undefined,
      position === 'end' && leaves[0]?.id === endEdgeId
        ? tablePinnedHeaderEndEdgeClassName
        : undefined,
      onSeam ? tablePinnedSeamHeaderCellClassName : undefined,
    )
  }
  const cellClassName = (column: any): string | undefined => {
    const position = column.getIsPinned?.() ?? false
    if (!position) return undefined
    return cn(
      tablePinnedCellClassName,
      position === 'start' && column.id === startEdgeId ? tablePinnedStartEdgeClassName : undefined,
      position === 'end' && column.id === endEdgeId ? tablePinnedEndEdgeClassName : undefined,
    )
  }
  // TanStack builds header groups per pin region, so a group whose leaves live in different regions
  // splits into one cell per region. Rendering the three regions row by row keeps every cell's
  // colSpan inside a single region, which is what makes a grouped header pinnable at all.
  const start: TableHeaderGroupLike[] = table.getStartHeaderGroups?.() ?? []
  const center: TableHeaderGroupLike[] = table.getCenterHeaderGroups?.() ?? []
  const end: TableHeaderGroupLike[] = table.getEndHeaderGroups?.() ?? []
  let headerGroups: TableHeaderGroupLike[]
  if (start.length === 0 && end.length === 0) {
    headerGroups = table.getHeaderGroups()
  } else {
    const rowCount = Math.max(start.length, center.length, end.length)
    headerGroups = Array.from({ length: rowCount }, (_, rowIndex) => ({
      id: `pinned-row-${rowIndex}`,
      headers: [
        ...(start[rowIndex]?.headers ?? []),
        ...(center[rowIndex]?.headers ?? []),
        ...(end[rowIndex]?.headers ?? []),
      ],
    }))
  }
  return { leafColumns, headerGroups, headerClassName, cellClassName }
}

@Component({
  selector: 'div[tableExampleRender]',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    FlexRender,
    TableColGroup,
    TableRoot,
    TableHeader,
    TableBody,
    TableFooter,
    TableRow,
    TableHead,
    TableCell,
    TableColumnResizeHandle,
    TableColumnMenuContent,
    TableExampleHeaderMenu,
    TableDndTargetDirective,
    ContextMenuRoot,
    ContextMenuContent,
    PopoverPortal,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './table-render.html',
})
export class TableExampleRender {
  readonly table = input.required<any>()
  readonly scroll = input<TableScrollOptions>()
  readonly loading = input<boolean | TableLoadingProps>(false)
  /** 空态内容。给了就在 body 里渲染一行跨所有列的单元格，没给就不插入任何行。 */
  readonly empty = input<string | number | TemplateRef<unknown>>()
  /** 透传到 `TableRoot.containerClassName`，用于在容器上覆盖 CSS 变量。 */
  readonly className = input<string>()
  /** 完整网格；透传 `TableRoot.border`。 */
  readonly border = input(false, { transform: booleanAttribute })
  /** 斑马纹；透传 `TableRoot.striped`。 */
  readonly striped = input(false, { transform: booleanAttribute })
  /** 密度预设；透传 `TableRoot.density`。 */
  readonly density = input<TableDensity>()
  /** 页面级吸顶；透传 `TableRoot.sticky`。 */
  readonly sticky = input<boolean | TableStickyOptions>(false)
  /** 行 hover 开关；透传 `TableRoot.hoverable`。 */
  readonly hoverable = input(true, { transform: booleanAttribute })
  /** 合计行内容：`ng-template` 里写 `tr[tableRow]`。 */
  readonly footer = input<TemplateRef<unknown> | string | number>()
  /** 合计行吸底；透传 `TableFooter.sticky`。 */
  readonly footerSticky = input(false, { transform: booleanAttribute })
  readonly getHeaderProps = input<((header: any) => TableRenderAttrs | undefined) | undefined>()
  readonly getCellProps = input<((cell: any) => TableRenderAttrs | undefined) | undefined>()
  readonly getRowProps = input<((row: any) => TableRenderAttrs | undefined) | undefined>()
  readonly wrapHeader = input<TemplateRef<TableWrapHeaderContext> | undefined>()
  readonly headerMenu = input<TableHeaderMenuOptions | undefined>()
  readonly scrollChange = output<{ top: number; left: number; max: number }>()

  protected readonly tableEmptyClassName = tableEmptyClassName
  protected readonly geometry = computed(() => getTableRenderGeometry(this.table()))
  protected readonly topRows = computed<any[]>(() => (this.table() as any).getTopRows?.() ?? [])
  private readonly centerRows = computed<any[]>(
    () => (this.table() as any).getCenterRows?.() ?? [],
  )
  protected readonly bottomRows = computed<any[]>(
    () => (this.table() as any).getBottomRows?.() ?? [],
  )
  protected readonly bodyRows = computed<any[]>(() =>
    this.topRows().length + this.bottomRows().length > 0
      ? this.centerRows()
      : this.table().getRowModel().rows,
  )

  private readonly root = viewChild.required(TableRoot)
  private readonly topBand = viewChild<ElementRef<HTMLTableSectionElement>>('topBand')
  private readonly bottomBand = viewChild<ElementRef<HTMLTableSectionElement>>('bottomBand')

  /** 公开给示例的命令式滚动入口，委托内部 TableRoot。 */
  scrollTo(options: { top?: number; left?: number; behavior?: ScrollBehavior }): void {
    this.root().scrollTo(options)
  }

  protected readonly topOffsets = usePinnedRowOffsets(
    computed(() => this.topBand()?.nativeElement ?? null),
    () => this.topRows().length,
  )
  protected readonly bottomOffsets = usePinnedRowOffsets(
    computed(() => this.bottomBand()?.nativeElement ?? null),
    () => this.bottomRows().length,
  )

  protected readonly emptyTemplate = computed<TemplateRef<unknown> | undefined>(() => {
    const value = this.empty()
    return value instanceof TemplateRef ? (value as TemplateRef<unknown>) : undefined
  })
  protected readonly emptyText = computed<string | undefined>(() => {
    const value = this.empty()
    return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined
  })
  protected readonly showEmpty = computed(
    () => this.bodyRows().length === 0 && this.empty() !== undefined,
  )
  protected readonly footerTemplate = computed<TemplateRef<unknown> | undefined>(() => {
    const value = this.footer()
    return value instanceof TemplateRef ? (value as TemplateRef<unknown>) : undefined
  })
  protected readonly footerText = computed<string | undefined>(() => {
    const value = this.footer()
    return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined
  })

  protected readonly contextMenuPopoverProps: NonNullable<
    ContextMenuOptions<unknown>['popoverProps']
  > = {
    onOpenAutoFocus: (event) => {
      if (event.reason === 'trigger-context-menu' && event.originalEvent instanceof MouseEvent) {
        event.preventDefault()
      }
    },
  }

  protected headerKey(header: any, index: number): string {
    return `${header.id}-${index}`
  }

  protected rowAttrs(row: any): ResolvedAttrs {
    return resolveAttrs(this.getRowProps()?.(row))
  }

  protected rowClass(
    index: number,
    rowsLength: number,
    pin: 'top' | 'bottom' | undefined,
    extra: ResolvedAttrs,
  ): string {
    const last = index === rowsLength - 1
    return cn(
      pin
        ? cn(
            tablePinnedRowClassName,
            pin === 'top'
              ? last && tablePinnedTopRowEdgeClassName
              : index === 0 && tablePinnedBottomRowEdgeClassName,
          )
        : undefined,
      extra.class,
    )
  }

  protected rowStyle(
    index: number,
    rowsLength: number,
    pin: 'top' | 'bottom' | undefined,
    extra: ResolvedAttrs,
  ): string {
    const pinStyle =
      pin === 'top'
        ? { top: `calc(var(--table-header-height, 0px) + ${this.topOffsets()[index] ?? 0}px)` }
        : pin === 'bottom'
          ? { bottom: `${this.bottomOffsets()[rowsLength - 1 - index] ?? 0}px` }
          : undefined
    return mergeStyle(pinStyle, extra.style)
  }

  protected onRowClick(event: MouseEvent, extra: ResolvedAttrs): void {
    extra.click?.(event)
  }

  protected visibleCells(row: any): any[] {
    return getTableVisibleCells(this.table() as any, row)
  }

  protected cellAttrs(cell: any): ResolvedAttrs {
    return resolveAttrs(this.getCellProps()?.(cell))
  }

  protected cellEllipsis(cell: any): boolean {
    return getTableColumnEllipsis(cell.column)
  }

  protected cellTitleAttr(cell: any): string | undefined {
    const ellipsis = this.cellEllipsis(cell)
    return ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined
  }

  protected cellClass(cell: any, extra: ResolvedAttrs): string {
    return cn(
      this.geometry().cellClassName(cell.column),
      getTableColumnAlignClassName(cell.column),
      extra.class,
    )
  }

  protected cellStyle(cell: any, extra: ResolvedAttrs): string {
    return mergeStyle(getTableColumnPinStyles(cell.column), extra.style)
  }

  protected headAttrs(header: any): ResolvedAttrs {
    return resolveAttrs(this.getHeaderProps()?.(header))
  }

  protected headEllipsis(header: any): boolean {
    return getTableColumnEllipsis(header.column)
  }

  protected headTitle(header: any): string | undefined {
    const ellipsis = this.headEllipsis(header)
    return ellipsis && getTableColumnEllipsisTitle(header.column) ? headerTitle(header) : undefined
  }

  protected headClass(header: any, extra: ResolvedAttrs): string {
    return cn(
      this.geometry().headerClassName(header),
      getTableColumnAlignClassName(header.column),
      extra.class,
    )
  }

  protected headStyle(header: any, extra: ResolvedAttrs): string {
    return mergeStyle(getTableHeaderPinStyles(header), extra.style)
  }

  protected onHeaderContextMenu(
    event: MouseEvent,
    header: any,
    root: TableExampleHeaderMenu | undefined,
  ): void {
    const menu = this.headerMenu()
    if (!menu || !root) return
    menu.onOpen?.(header)
    root.open(event, { column: header.column, table: this.table() })
  }
}
