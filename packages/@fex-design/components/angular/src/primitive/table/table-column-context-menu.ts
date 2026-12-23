import { NgTemplateOutlet } from '@angular/common'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  TemplateRef,
} from '@angular/core'
import type { Column, RowData, Table, TableFeatures } from '@tanstack/angular-table'
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import type { DropdownRootOptions } from '@fex-design/core/dropdown/types'
import { MoreIcon } from '@fex-design/angular/icons/more'
import { Button } from '@fex-design/angular/primitive/button'
import {
  ContextMenuContent,
  ContextMenuRoot,
  ContextMenuTrigger,
} from '@fex-design/angular/primitive/context-menu'
import {
  DropdownContent,
  DropdownPortal,
  DropdownRoot,
  DropdownTrigger,
} from '@fex-design/angular/primitive/dropdown'
import type { TableColumnMenuAction } from './table-column-menu-actions'
import {
  TableColumnMenuContent,
  type TableColumnMenuItem,
} from './table-column-menu-content'

/** 自定义菜单项：一条自描述策略，与内置项同构。 */
export interface TableColumnContextMenuCustomItem<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends TableColumnMenuAction<TFeatures, TData> {}

/** 兼容旧名：内置 key 与自描述策略均可。 */
export type TableColumnContextMenuItem<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> = TableColumnMenuItem<TFeatures, TData>

/** 菜单项与自适应配置——右键版与点击版共用。 */
export interface TableColumnMenuOptions<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> {
  items?: readonly TableColumnMenuItem<TFeatures, TData>[]
  strategies?: Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>
  onAutosizeColumn?:
    | ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void)
    | undefined
  onAutosizeAll?: ((table: Table<TFeatures, TData>) => void) | undefined
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

interface BaseColumnMenuProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends TableColumnMenuOptions<TFeatures, TData> {
  column: Column<TFeatures, TData>
  table: Table<TFeatures, TData>
  disabled?: boolean
}

export interface TableColumnContextMenuProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends BaseColumnMenuProps<TFeatures, TData> {
  /** 右键触发按钮的内容模板；不传时渲染 More 图标。 */
  trigger?: TemplateRef<unknown>
}

export interface TableColumnMenuProps<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
> extends BaseColumnMenuProps<TFeatures, TData> {
  /** 点击触发的按钮内容模板；不传时渲染 More 图标。 */
  trigger?: TemplateRef<unknown>
  /** 弹出位置、触发方式等透传给底层 Dropdown。默认点击触发。 */
  popoverProps?: DropdownRootOptions['popoverProps']
}

/** 右键触发的列菜单（快捷封装）：整块 th 或自定义触发区右键打开。 */
@Component({
  selector: 'span[tableColumnContextMenu]',
  standalone: true,
  exportAs: 'tableColumnContextMenu',
  imports: [
    NgTemplateOutlet,
    Button,
    MoreIcon,
    ContextMenuRoot,
    ContextMenuTrigger,
    ContextMenuContent,
    TableColumnMenuContent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    @if (!disabled()) {
      <div contextMenuRoot class="inline-flex" [popoverProps]="contextMenuPopoverProps">
        <button
          button
          contextMenuTrigger
          type="button"
          variant="text"
          class="size-7 p-0"
          aria-label="Column actions"
          [contextMenuTrigger]="payload()"
        >
          @if (trigger(); as customTrigger) {
            <ng-container [ngTemplateOutlet]="customTrigger" />
          } @else {
            <svg moreIcon class="size-4"></svg>
          }
        </button>
        <div contextMenuContent>
          <span
            tableColumnMenuContent
            [column]="column()"
            [table]="table()"
            [items]="items()"
            [strategies]="strategies()"
            [onAutosizeColumn]="onAutosizeColumn()"
            [onAutosizeAll]="onAutosizeAll()"
            [autoSizeOptions]="autoSizeOptions()"
          ></span>
        </div>
      </div>
    }
  `,
})
export class TableColumnContextMenu<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
>{
  readonly column = input.required<Column<TFeatures, TData>>()
  readonly table = input.required<Table<TFeatures, TData>>()
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly trigger = input<TemplateRef<unknown>>()
  readonly items = input<readonly TableColumnMenuItem<TFeatures, TData>[]>()
  readonly strategies = input<Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>>()
  readonly onAutosizeColumn = input<
    ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void) | undefined
  >()
  readonly onAutosizeAll = input<((table: Table<TFeatures, TData>) => void) | undefined>()
  readonly autoSizeOptions = input<ColumnAutoSizeOptions | undefined>()

  protected readonly payload = computed(() => ({ column: this.column(), table: this.table() }))
  protected readonly contextMenuPopoverProps: NonNullable<
    ContextMenuOptions<unknown>['popoverProps']
  > = {
    onOpenAutoFocus: (event) => {
      if (event.reason === 'trigger-context-menu' && event.originalEvent instanceof MouseEvent) {
        event.preventDefault()
      }
    },
  }
}

/**
 * 通用列菜单：任意按钮/图标点击触发，内容与右键版完全共用同一份策略注册表。
 */
@Component({
  selector: 'span[tableColumnMenu]',
  standalone: true,
  exportAs: 'tableColumnMenu',
  imports: [
    NgTemplateOutlet,
    Button,
    MoreIcon,
    DropdownRoot,
    DropdownTrigger,
    DropdownPortal,
    DropdownContent,
    TableColumnMenuContent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    @if (!disabled()) {
      <div dropdownRoot class="inline-flex" [popoverProps]="popoverProps()">
        <button
          button
          dropdownTrigger
          type="button"
          variant="text"
          class="size-7 p-0"
          aria-label="Column actions"
        >
          @if (trigger(); as customTrigger) {
            <ng-container [ngTemplateOutlet]="customTrigger" />
          } @else {
            <svg moreIcon class="size-4"></svg>
          }
        </button>
        <ng-template dropdownPortal>
          <div dropdownContent>
            <span
              tableColumnMenuContent
              [column]="column()"
              [table]="table()"
              [items]="items()"
              [strategies]="strategies()"
              [onAutosizeColumn]="onAutosizeColumn()"
              [onAutosizeAll]="onAutosizeAll()"
              [autoSizeOptions]="autoSizeOptions()"
            ></span>
          </div>
        </ng-template>
      </div>
    }
  `,
})
export class TableColumnMenu<
  TFeatures extends TableFeatures = TableFeatures,
  TData extends RowData = RowData,
>{
  readonly column = input.required<Column<TFeatures, TData>>()
  readonly table = input.required<Table<TFeatures, TData>>()
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly trigger = input<TemplateRef<unknown>>()
  readonly popoverProps = input<DropdownRootOptions['popoverProps']>()
  readonly items = input<readonly TableColumnMenuItem<TFeatures, TData>[]>()
  readonly strategies = input<Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>>()
  readonly onAutosizeColumn = input<
    ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void) | undefined
  >()
  readonly onAutosizeAll = input<((table: Table<TFeatures, TData>) => void) | undefined>()
  readonly autoSizeOptions = input<ColumnAutoSizeOptions | undefined>()
}
