/** 默认渲染管线：把 TanStack 的 header / cell 渲染成项目 Table 部件。
 * 与 React `ui/table/table-render.tsx` 对齐：只接入 classNames / styles 与可选虚拟化，
 * 不复制或修改 Primitive 的行为。 */
import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  TemplateRef,
  viewChild,
} from '@angular/core'
import { FlexRender } from '@tanstack/angular-table'
import type { Table } from '@tanstack/angular-table'
import type { TableDensity } from '@fex-design/core/table/density'
import { tableEmptyClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { NativeAttributesDirective } from '@fex-design/angular/directives/native-attributes'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import { getTableColumnAlignClassName, getTableColumnEllipsis, getTableColumnEllipsisTitle, getTableColumnPinStyles, getTableVisibleCells, TableBody, TableCaption, TableCell, TableColumnVirtualizer, TableFooter, TableRoot, TableRow, TableVirtualBody, type TableLoadingProps, type TableScrollOptions, type TableStickyOptions } from '@fex-design/angular/primitive/table'
import { TableRenderHeader } from './table-render-header'
import { getTableRenderGeometry } from './table-render-geometry'
import { toggleRowExpandByClick } from '@fex-design/core/table/use-table-options'
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import {
  getTableCellTreeIndentStyle,
  getTableTreeIndentPlan,
  type TableTreeIndentPlan,
} from '@fex-design/core/table/use-table-options'
import { cellTitle, contentTemplate, contentText, usePinnedRowOffsets, footerCellClass, getPinnedRowClass, getPinnedRowStyle, getTableColumnWidth, isFooterConfig, partClass, resolveCellAttrs, resolveRowAttrs } from './table-render-helpers'
import type { ResolvedTableAttrs } from './table-render-helpers'
import type {
  TableCellAttrs,
  TableClassNames,
  TableContextMenuOptions,
  TableFooterCell,
  TableFooterConfig,
  TableHeadAttrs,
  TableRowAttrs,
  TableStyles,
  TableVirtualOptions,
} from './table-types'

export interface RenderTableProps {
  table: Table<any, any>
  scroll?: TableScrollOptions | undefined
  loading?: boolean | TableLoadingProps | undefined
  empty?: string | number | TemplateRef<unknown> | undefined
  border?: boolean | undefined
  striped?: boolean | undefined
  density?: TableDensity | undefined
  sticky?: boolean | TableStickyOptions | undefined
  hoverable?: boolean | undefined
  caption?: string | number | TemplateRef<unknown> | undefined
  footer?: string | number | TemplateRef<unknown> | TableFooterConfig | undefined
  footerSticky?: boolean | undefined
  virtual?: boolean | TableVirtualOptions | undefined
  onRow?: ((row: any, index: number) => TableRowAttrs | undefined) | undefined
  onHeaderRow?: ((headerGroup: any, index: number) => TableRowAttrs | undefined) | undefined
  onCell?: ((cell: any) => TableCellAttrs | undefined) | undefined
  onHeaderCell?: ((header: any) => TableHeadAttrs | undefined) | undefined
  contextMenu?: TableContextMenuOptions | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
  scrollChange?: ((position: { top: number; left: number; max: number }) => void) | undefined
}

@Component({
  selector: 'div[tableRender]',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    FlexRender,
    TableRoot,
    TableCaption,
    TableBody,
    TableFooter,
    TableRow,
    TableCell,
    TableVirtualBody,
    TableColumnVirtualizer,
    TableRenderHeader,
    NativeAttributesDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './table-render.html',
})
export class RenderTable {
  readonly table = input.required<Table<any, any>>()
  readonly scroll = input<RenderTableProps['scroll']>()
  readonly loading = input<boolean | TableLoadingProps>(false)
  readonly empty = input<RenderTableProps['empty']>()
  readonly border = input(false)
  readonly striped = input(false)
  readonly density = input<RenderTableProps['density']>()
  readonly sticky = input<RenderTableProps['sticky']>(false)
  readonly hoverable = input(true)
  readonly caption = input<RenderTableProps['caption']>()
  readonly footer = input<RenderTableProps['footer']>()
  readonly footerSticky = input(false)
  readonly virtual = input<RenderTableProps['virtual']>(false)
  readonly onRow = input<RenderTableProps['onRow']>()
  readonly onHeaderRow = input<RenderTableProps['onHeaderRow']>()
  readonly onCell = input<RenderTableProps['onCell']>()
  readonly onHeaderCell = input<RenderTableProps['onHeaderCell']>()
  readonly contextMenu = input<RenderTableProps['contextMenu']>()
  readonly classNames = input<RenderTableProps['classNames']>()
  readonly styles = input<RenderTableProps['styles']>()
  readonly scrollChange = output<{ top: number; left: number; max: number }>()

  protected readonly partClass = partClass
  protected readonly tableEmptyClassName = tableEmptyClassName
  protected readonly geometry = computed(() => getTableRenderGeometry(this.table()))
  // tree 缩进计划：展开列工厂写入 meta.treeIndent 锚点 + 第一个数据列；depth>0 的行自动缩进。
  protected readonly indentPlan = computed<TableTreeIndentPlan | undefined>(() =>
    getTableTreeIndentPlan(this.geometry().leafColumns),
  )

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
  protected readonly topOffsets = usePinnedRowOffsets(
    computed(() => this.topBand()?.nativeElement ?? null),
    () => this.topRows().length,
  )
  protected readonly bottomOffsets = usePinnedRowOffsets(
    computed(() => this.bottomBand()?.nativeElement ?? null),
    () => this.bottomRows().length,
  )

  protected readonly virtualEnabled = computed(() => Boolean(this.virtual()))
  private readonly virtualOptions = computed<TableVirtualOptions | undefined>(() => {
    const value = this.virtual()
    return typeof value === 'object' ? value : undefined
  })
  protected readonly virtualEstimateSize = computed(
    () => this.virtualOptions()?.estimateSize ?? 40,
  )
  protected readonly virtualOverscan = computed(() => this.virtualOptions()?.overscan ?? 6)
  protected readonly virtualItemKey = (_index: number, row: any): string | number => row.id

  protected readonly columnWidths = computed(() =>
    this.geometry().leafColumns.map(
      (column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150,
    ),
  )
  protected readonly columnVirtualEnabled = computed(() => Boolean(this.virtualOptions()?.columns))
  protected readonly columnOverscan = computed(() => {
    const columns = this.virtualOptions()?.columns
    return typeof columns === 'object' ? columns.overscan : undefined
  })
  protected readonly pinnedColumnIndices = computed(() => {
    const indices = new Set<number>()
    this.geometry().leafColumns.forEach((column: any, index: number) => {
      if (column.getIsPinned?.()) indices.add(index)
    })
    return indices
  })

  protected visibleLeafColumns(window?: VirtualColumnWindow): any[] {
    const columns = this.geometry().leafColumns
    return window?.virtualized ? columns.slice(window.start, window.end) : columns
  }

  protected readonly headerColumnIndex = (header: any): number =>
    this.geometry().leafColumns.findIndex((column: any) => column.id === header.column?.id)

  protected readonly captionTemplate = computed(() => contentTemplate(this.caption()))
  protected readonly captionText = computed(() => contentText(this.caption()))
  protected readonly emptyTemplate = computed(() => contentTemplate(this.empty()))
  protected readonly emptyText = computed(() => contentText(this.empty()))
  protected readonly showEmpty = computed(
    () => this.bodyRows().length === 0 && this.empty() !== undefined,
  )
  protected readonly footerConfig = computed<TableFooterConfig | undefined>(() => {
    const footer = this.footer()
    return isFooterConfig(footer) ? footer : undefined
  })
  protected readonly footerTemplate = computed(() => contentTemplate(this.footer()))
  protected readonly footerText = computed(() => contentText(this.footer()))

  protected readonly columnWidth = getTableColumnWidth
  protected readonly footerCellClass = footerCellClass

  /** 公开给外层 UI Table 的命令式滚动入口，委托内部 TableRoot。 */
  scrollTo(options: { top?: number; left?: number; behavior?: ScrollBehavior }): void {
    this.root().scrollTo(options)
  }

  private readonly expandRowClickCache = new WeakMap<object, (event: MouseEvent) => void>()

  /** TanStack 的 TableOptions 没有字符串索引签名，Angular 严格模式下需经 unknown 转换读取自定义开关。 */
  private get tableOptions(): Record<string, unknown> {
    return this.table().options as unknown as Record<string, unknown>
  }

  protected rowAttrs(row: any, index: number): ResolvedTableAttrs {
    const resolved = resolveRowAttrs(this.onRow()?.(row, index))
    // expandRowByClick：行点击切换展开，与用户 onRow 的 onClick 共存。
    // handler 按 row 缓存，避免每次变更检测重建导致 native-attributes 反复摘挂监听。
    if (this.tableOptions.expandRowByClick === true) {
      const cache = this.expandRowClickCache
      let handler = cache.get(row)
      if (!handler) {
        handler = (event: MouseEvent) => {
          this.onRow()?.(row, index)?.onClick?.(event)
          toggleRowExpandByClick(
            { options: this.tableOptions },
            row,
            event,
          )
        }
        cache.set(row, handler)
      }
      return { ...resolved, native: { ...resolved.native, onClick: handler } }
    }
    return resolved
  }

  protected rowClass(
    row: any,
    index: number,
    rows: readonly any[],
    pin: 'top' | 'bottom' | undefined,
    extra: ResolvedTableAttrs,
  ): string {
    // expandRowByClick 开启时，可展开行自带 pointer 光标（用户 onRow 传入的 class 优先）。
    const expandPointer =
      this.tableOptions.expandRowByClick === true && row.getCanExpand?.()
        ? 'cursor-pointer'
        : undefined
    return cn(expandPointer, getPinnedRowClass(index, rows.length, pin, extra.class, this.classNames()))
  }

  protected rowStyle(
    index: number,
    rowsLength: number,
    pin: 'top' | 'bottom' | undefined,
    extra: ResolvedTableAttrs,
  ): string {
    return getPinnedRowStyle(
      index,
      rowsLength,
      pin,
      extra.style,
      this.styles(),
      this.topOffsets(),
      this.bottomOffsets(),
    )
  }

  protected visibleCells(row: any, window?: VirtualColumnWindow): any[] {
    const all = getTableVisibleCells(this.table(), row).filter(
      (cell: any) => this.onCell()?.(cell)?.hidden !== true,
    )
    return window?.virtualized ? all.slice(window.start, window.end) : all
  }

  protected cellAttrs(cell: any): ResolvedTableAttrs {
    return resolveCellAttrs(this.onCell()?.(cell))
  }

  protected cellEllipsis(cell: any): boolean {
    return getTableColumnEllipsis(cell.column)
  }

  protected cellColSpan(cell: any): number | null {
    return this.onCell()?.(cell)?.colSpan ?? null
  }

  protected cellRowSpan(cell: any): number | null {
    return this.onCell()?.(cell)?.rowSpan ?? null
  }

  protected cellTitleAttr(cell: any): string | undefined {
    const ellipsis = this.cellEllipsis(cell)
    return ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined
  }

  protected cellClass(cell: any, extra: ResolvedTableAttrs): string {
    return cn(
      this.geometry().cellClassName(cell.column),
      getTableColumnAlignClassName(cell.column),
      this.classNames()?.cell,
      extra.class,
    )
  }

  protected cellStyle(cell: any, extra: ResolvedTableAttrs): string {
    const plan = this.indentPlan()
    return mergeStyle(
      getTableColumnPinStyles(cell.column),
      plan?.columnIds.has(cell.column.id) ? getTableCellTreeIndentStyle(cell.row, plan) : undefined,
      this.styles()?.cell,
      extra.style,
    )
  }

  protected footerCellTemplate(cell: TableFooterCell): TemplateRef<unknown> | undefined {
    return contentTemplate(cell.content)
  }

  protected footerCellText(cell: TableFooterCell): string | undefined {
    return contentText(cell.content)
  }
}
