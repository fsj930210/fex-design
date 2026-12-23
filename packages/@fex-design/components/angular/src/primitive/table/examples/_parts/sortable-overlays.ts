/**
 * 拖拽跟随浮层：挂到 document.body 的 fixed 浮层，复刻可见表结构。
 * 与 React `_table-dnd-overlay.tsx` 对齐。
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  type AfterViewChecked,
  type AfterViewInit,
  type OnDestroy,
} from '@angular/core'
import { FlexRender } from '@fex-design/angular/primitive/table'
import {
  tableBodyClassName,
  tableCellClassName,
  tableClassName,
  tableHeadClassName,
  tableHeaderClassName,
  tableRowClassName,
} from '@fex-design/components-styles/table'
import { getTableOrderedLeafColumns } from '@fex-design/angular/primitive/table'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import type { ColumnBlock } from '../_table-group-dnd'
import { snapOverlayToRow } from '../_table-row-dnd'
import {
  SortableColGroup,
  overlayClassName,
  portalToBody,
  type OverlayStyle,
} from './sortable-overlay-common'

/**
 * 列拖拽跟随鼠标的预览：真实表头 + 该列每一行的单元格。
 * 宽度沿用 sortable 测得的真实列宽，保证视觉位置和命中判定一致。
 */
@Component({
  selector: 'div[columnDragOverlay]',
  standalone: true,
  imports: [FlexRender, SortableColGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'overlayClassName',
    '[style]': 'hostStyle()',
    'data-slot': 'table-column-drag-overlay',
  },
  template: `
    <table [class]="tableClassName">
      <colgroup sortableColGroup [columns]="columns()"></colgroup>
      <thead [class]="tableHeaderClassName">
        <tr [class]="tableRowClassName">
          @if (header(); as current) {
            <th [class]="tableHeadClassName">
              <ng-template [flexRenderHeader]="current" let-headerValue>{{ headerValue }}</ng-template>
            </th>
          }
        </tr>
      </thead>
      <tbody [class]="tableBodyClassName">
        @for (row of rows(); track row.id) {
          @let cell = cellFor(row);
          @if (cell) {
            <tr [class]="tableRowClassName">
              <td [class]="tableCellClassName">
                <ng-template [flexRenderCell]="cell" let-cellValue>{{ cellValue }}</ng-template>
              </td>
            </tr>
          }
        }
      </tbody>
    </table>
  `,
})
export class ColumnDragOverlay implements AfterViewInit, OnDestroy {
  readonly overlayTable = input.required<any>()
  readonly columnId = input.required<string>()
  readonly overlayStyle = input<OverlayStyle>({})
  readonly snap = input(false)

  protected readonly overlayClassName = overlayClassName
  protected readonly tableClassName = tableClassName
  protected readonly tableHeaderClassName = tableHeaderClassName
  protected readonly tableHeadClassName = tableHeadClassName
  protected readonly tableRowClassName = tableRowClassName
  protected readonly tableBodyClassName = tableBodyClassName
  protected readonly tableCellClassName = tableCellClassName
  protected readonly hostStyle = computed(() =>
    mergeStyle(this.overlayStyle(), { height: 'auto' }),
  )

  // 浮层里的 table 是活实例：行模型在拖拽预览中随时变化，不走 computed 缓存，
  // 每次宿主重新求值（overlayStyle 引用变化 / snapshot 更新）都读最新表结构。
  protected header(): any {
    return (this.overlayTable().getFlatHeaders() as any[]).find(
      (item) => item.column.id === this.columnId(),
    )
  }

  protected rows(): any[] {
    return this.overlayTable().getRowModel().rows
  }

  protected columns(): any[] {
    const column = this.overlayTable().getColumn?.(this.columnId())
    return column ? [column] : []
  }

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private restore?: (() => void) | undefined

  ngAfterViewInit(): void {
    this.restore = portalToBody(this.element)
  }

  ngOnDestroy(): void {
    this.restore?.()
    this.element.remove()
  }

  protected cellFor(row: any): any {
    return (row.getAllCellsByColumnId() as Record<string, any>)[this.columnId()]
  }
}

/**
 * 分组整组拖拽跟随鼠标的预览：分组表头 + 组内每个叶列的表头，以及每一行里属于该块的单元格。
 */
@Component({
  selector: 'div[blockDragOverlay]',
  standalone: true,
  imports: [FlexRender, SortableColGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'overlayClassName',
    '[style]': 'hostStyle()',
    'data-slot': 'table-group-drag-overlay',
  },
  template: `
    <table [class]="tableClassName">
      <colgroup sortableColGroup [columns]="columns()"></colgroup>
      <thead [class]="tableHeaderClassName">
        <tr [class]="tableRowClassName">
          @if (block().columnIds.length > 1) {
            <th [class]="tableHeadClassName" [attr.colSpan]="block().columnIds.length">
              {{ block().label }}
            </th>
          }
        </tr>
        <tr [class]="tableRowClassName">
          @for (header of headers(); track header.column.id) {
            <th [class]="tableHeadClassName">
              <ng-template [flexRenderHeader]="header" let-headerValue>{{ headerValue }}</ng-template>
            </th>
          }
        </tr>
      </thead>
      <tbody [class]="tableBodyClassName">
        @for (row of rows(); track row.id) {
          @let cells = cellsFor(row);
          <tr [class]="tableRowClassName">
            @for (id of block().columnIds; track id) {
              @if (cells[id]) {
                <td [class]="tableCellClassName">
                  <ng-template [flexRenderCell]="cells[id]" let-cellValue>{{ cellValue }}</ng-template>
                </td>
              }
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class BlockDragOverlay implements AfterViewInit, OnDestroy {
  readonly overlayTable = input.required<any>()
  readonly block = input.required<ColumnBlock>()
  readonly overlayStyle = input<OverlayStyle>({})
  readonly snap = input(false)

  protected readonly overlayClassName = overlayClassName
  protected readonly tableClassName = tableClassName
  protected readonly tableHeaderClassName = tableHeaderClassName
  protected readonly tableHeadClassName = tableHeadClassName
  protected readonly tableRowClassName = tableRowClassName
  protected readonly tableBodyClassName = tableBodyClassName
  protected readonly tableCellClassName = tableCellClassName
  protected readonly hostStyle = computed(() =>
    mergeStyle(this.overlayStyle(), { height: 'auto' }),
  )
  protected headers(): any[] {
    return this.block()
      .columnIds.map((id) =>
        (this.overlayTable().getFlatHeaders() as any[]).find((item) => item.column.id === id),
      )
      .filter(Boolean)
  }

  protected rows(): any[] {
    return this.overlayTable().getRowModel().rows
  }

  protected columns(): any[] {
    return this.block()
      .columnIds.map((id) => this.overlayTable().getColumn?.(id))
      .filter(Boolean)
  }

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private restore?: (() => void) | undefined

  ngAfterViewInit(): void {
    this.restore = portalToBody(this.element)
  }

  ngOnDestroy(): void {
    this.restore?.()
    this.element.remove()
  }

  protected cellsFor(row: any): Record<string, any> {
    return row.getAllCellsByColumnId()
  }
}

/**
 * 行拖拽跟随鼠标的预览：整行所有可见列的单元格。层级缩进按 row.depth 复刻，
 * 让子行在 overlay 里也能看出层级。
 */
@Component({
  selector: 'div[rowDragOverlay]',
  standalone: true,
  imports: [FlexRender, SortableColGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'overlayClassName',
    '[style]': 'hostStyle()',
    'data-slot': 'table-row-drag-overlay',
  },
  template: `
    @if (row()) {
      <table [class]="tableClassName">
        <colgroup sortableColGroup [columns]="orderedColumns()"></colgroup>
        <tbody [class]="tableBodyClassName">
          <tr [class]="tableRowClassName">
            @for (cell of orderedCells(); track cell.id) {
              <td [class]="tableCellClassName" [style]="cellStyle(cell)">
                <ng-template [flexRenderCell]="cell" let-cellValue>{{ cellValue }}</ng-template>
              </td>
            }
          </tr>
        </tbody>
      </table>
    }
  `,
})
export class RowDragOverlay implements AfterViewInit, AfterViewChecked, OnDestroy {
  readonly overlayTable = input.required<any>()
  readonly rowId = input.required<string>()
  readonly overlayStyle = input<OverlayStyle>({})
  readonly snap = input(false)

  protected readonly overlayClassName = overlayClassName
  protected readonly tableClassName = tableClassName
  protected readonly tableRowClassName = tableRowClassName
  protected readonly tableBodyClassName = tableBodyClassName
  protected readonly tableCellClassName = tableCellClassName
  protected readonly hostStyle = computed(() => mergeStyle(this.overlayStyle()))

  protected orderedColumns(): any[] {
    return getTableOrderedLeafColumns(this.overlayTable())
  }

  protected row(): any | undefined {
    return (this.overlayTable().getRowModel().rows as any[]).find((item) => item.id === this.rowId())
  }

  protected orderedCells(): any[] {
    const row = this.row()
    if (!row) return []
    const cells = row.getAllCellsByColumnId() as Record<string, any>
    return this.orderedColumns()
      .map((column) => cells[column.id])
      .filter(Boolean)
  }

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private restore?: (() => void) | undefined

  ngAfterViewInit(): void {
    this.restore = portalToBody(this.element)
  }

  ngAfterViewChecked(): void {
    if (this.snap()) snapOverlayToRow(this.element, this.rowId())
  }

  ngOnDestroy(): void {
    this.restore?.()
    this.element.remove()
  }

  protected cellStyle(cell: any): OverlayStyle | undefined {
    const row = this.row()
    if (!row || row.depth <= 0 || cell.column.id !== 'name') return undefined
    return { paddingLeft: `${16 + row.depth * 20}px` }
  }
}
