/** 分组表头的逐行渲染：按 pinned 区拼接，保持与 Primitive 示例一致的 colSpan 与类名。 */
import { NgTemplateOutlet } from '@angular/common'
import { ChangeDetectionStrategy, Component, computed, Directive, inject, input } from '@angular/core'
import { FlexRender } from '@tanstack/angular-table'
import type { Table } from '@tanstack/angular-table'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import { cn } from '@fex-design/utils'
import {
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableHeaderPinStyles,
  TableColumnMenuContent,
  TableColumnResizeHandle,
  TableHead,
  TableRow,
} from '@fex-design/angular/primitive/table'
import { ContextMenuContent, ContextMenuRoot } from '@fex-design/angular/primitive/context-menu'
import { PopoverPortal } from '@fex-design/angular/primitive/popover'
import { NativeAttributesDirective } from '@fex-design/angular/directives/native-attributes'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import { tableHeaderClassName } from '@fex-design/components-styles/table'
import type { TableHeaderGroupLike } from './table-render-geometry'
import { headerTitle, partClass, resolveCellAttrs, resolveRowAttrs } from './table-render-helpers'
import type { ResolvedTableAttrs } from './table-render-helpers'
import type {
  TableClassNames,
  TableContextMenuOptions,
  TableHeadAttrs,
  TableRowAttrs,
  TableStyles,
} from './table-types'

/** 表头右键菜单的打开入口：与 `contextMenuRoot` 同挂在一个 `ng-container` 上，转发事件与 payload。 */
@Directive({
  selector: 'ng-container[tableHeaderContextMenu]',
  standalone: true,
  exportAs: 'tableHeaderContextMenu',
})
export class TableHeaderContextMenu {
  private readonly root = inject(ContextMenuRoot)

  open(event: Event, payload: unknown): void {
    this.root.openFromTrigger(event, payload)
  }
}

@Component({
  selector: 'thead[tableRenderHeader]',
  standalone: true,
  host: {
    'data-slot': 'table-header',
    '[class]': 'hostClass()',
    '[style]': 'hostStyle()',
  },
  imports: [
    NgTemplateOutlet,
    FlexRender,
    TableRow,
    TableHead,
    TableColumnResizeHandle,
    ContextMenuRoot,
    ContextMenuContent,
    TableHeaderContextMenu,
    PopoverPortal,
    TableColumnMenuContent,
    NativeAttributesDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './table-render-header.html',
})
export class TableRenderHeader {
  readonly table = input.required<Table<any, any>>()
  readonly headerGroups = input.required<readonly TableHeaderGroupLike[]>()
  readonly headerClassName = input.required<(header: any) => string | undefined>()
  readonly onHeaderCell = input<((header: any) => TableHeadAttrs | undefined) | undefined>()
  readonly onHeaderRow =
    input<((headerGroup: any, index: number) => TableRowAttrs | undefined) | undefined>()
  readonly contextMenu = input<TableContextMenuOptions | undefined>()
  readonly columnWindow = input<VirtualColumnWindow | undefined>(undefined)
  readonly headerColumnIndex = input<((header: any) => number) | undefined>(undefined)
  readonly classNames = input<TableClassNames | undefined>()
  readonly styles = input<TableStyles | undefined>()

  protected readonly partClass = partClass
  /** 宿主即 `<thead>`：合并原 `TableHeader` 指令的常驻类与调用方传入的覆盖类。 */
  protected readonly hostClass = computed(() =>
    cn(tableHeaderClassName, partClass('header', undefined, this.classNames())),
  )
  protected readonly hostStyle = computed(() => this.styles()?.header)
  protected readonly contextMenuPopoverProps: NonNullable<
    ContextMenuOptions<unknown>['popoverProps']
  > = {
    onOpenAutoFocus: (event) => {
      if (event.reason === 'trigger-context-menu' && event.originalEvent instanceof MouseEvent) {
        event.preventDefault()
      }
    },
  }

  private readonly visibleByGroup = computed<Map<string, any[]>>(() => {
    const map = new Map<string, any[]>()
    for (const group of this.headerGroups()) {
      map.set(
        group.id,
        group.headers.filter((header) => {
          if (this.metaSpan(header)?.hidden === true || this.onHeaderCell()?.(header)?.hidden === true) {
            return false
          }
          const window = this.columnWindow()
          const indexOf = this.headerColumnIndex()
          if (!window?.virtualized || !indexOf) return true
          const index = indexOf(header)
          return index >= window.start && index < window.end
        }),
      )
    }
    return map
  })

  /** 静态表头合并走列 meta.span（与其余框架一致），不依赖回调参数。 */
  private metaSpan(header: any): { colSpan?: number; rowSpan?: number; hidden?: boolean } | undefined {
    const span = header.column?.columnDef?.meta?.span as
      | { colSpan?: number; rowSpan?: number; hidden?: boolean }
      | undefined
    return span && typeof span === 'object' ? span : undefined
  }

  protected visibleHeaders(group: TableHeaderGroupLike): any[] {
    return this.visibleByGroup().get(group.id) ?? []
  }

  protected headerKey(header: any, index: number): string {
    return `${header.id}-${index}`
  }

  protected headerRowAttrs(group: TableHeaderGroupLike, index: number): ResolvedTableAttrs {
    return resolveRowAttrs(this.onHeaderRow()?.(group, index))
  }

  protected headerRowClass(extra: ResolvedTableAttrs): string {
    return cn(partClass('headerRow', undefined, this.classNames()), extra.class)
  }

  protected headerRowStyle(extra: ResolvedTableAttrs): string {
    return mergeStyle(this.styles()?.headerRow, extra.style)
  }

  protected headAttrs(header: any): ResolvedTableAttrs {
    return resolveCellAttrs(this.onHeaderCell()?.(header))
  }

  protected headColSpan(header: any): number {
    return this.metaSpan(header)?.colSpan ?? header.colSpan
  }

  protected headRowSpan(header: any): number | null {
    return this.metaSpan(header)?.rowSpan ?? null
  }

  protected headEllipsis(header: any): boolean {
    return getTableColumnEllipsis(header.column)
  }

  protected headTitle(header: any): string | undefined {
    const ellipsis = this.headEllipsis(header)
    return ellipsis && getTableColumnEllipsisTitle(header.column) ? headerTitle(header) : undefined
  }

  protected headClass(header: any, extra: ResolvedTableAttrs): string {
    return cn(
      this.headerClassName()(header),
      getTableColumnAlignClassName(header.column),
      this.classNames()?.head,
      extra.class,
    )
  }

  protected headStyle(header: any, extra: ResolvedTableAttrs): string {
    return mergeStyle(getTableHeaderPinStyles(header), this.styles()?.head, extra.style)
  }

  protected openHeaderMenu(
    event: MouseEvent,
    header: any,
    menu: TableHeaderContextMenu | undefined,
  ): void {
    menu?.open(event, { column: header.column, table: this.table() })
  }
}
