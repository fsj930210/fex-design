import { ChangeDetectionStrategy, Component, computed, input, TemplateRef, viewChild } from '@angular/core'
import { MoreIcon } from '@fex-design/angular/icons/more'
import { MoveDownIcon } from '@fex-design/angular/icons/move-down'
import { MoveUpIcon } from '@fex-design/angular/icons/move-up'
import type { TableColumnControlIcon, TableColumnSortButtonProps } from '@fex-design/angular/primitive/table'
import {
  TableColumnFilterPanel,
  TableColumnMenu,
  TableColumnSortButton,
} from '@fex-design/angular/primitive/table'

// 列控件按宽松形态接收，避免把示例各自的 features 泛型带进通用表头组件。
type ColumnLike = any

/** 表头「文字 + 排序按钮」，不传 icon 时使用内置三态箭头。 */
@Component({
  selector: 'div[sortHeaderCell]',
  standalone: true,
  imports: [TableColumnSortButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div class="flex items-center gap-1">
      <span>{{ label() }}</span>
      <span tableColumnSortButton [column]="column()"></span>
    </div>
  `,
})
export class SortHeaderCell {
  readonly label = input.required<string>()
  readonly column = input.required<ColumnLike>()
}

/** 表头「文字 + 排序按钮」，asc / desc 使用显式图标模板。 */
@Component({
  selector: 'div[sortArrowHeaderCell]',
  standalone: true,
  imports: [TableColumnSortButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <ng-template #asc>
      <svg
        class="size-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m5 12 7-7 7 7" />
        <path d="M12 19V5" />
      </svg>
    </ng-template>
    <ng-template #desc>
      <svg
        class="size-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
      </svg>
    </ng-template>
    <div class="flex items-center gap-1">
      <span>{{ label() }}</span>
      <span tableColumnSortButton [column]="column()" [icon]="icon()"></span>
    </div>
  `,
})
export class SortArrowHeaderCell {
  readonly label = input.required<string>()
  readonly column = input.required<ColumnLike>()
  private readonly ascTemplate = viewChild<TemplateRef<unknown>>('asc')
  private readonly descTemplate = viewChild<TemplateRef<unknown>>('desc')
  protected readonly icon = computed<TableColumnSortButtonProps<any>['icon']>(() => {
    const asc = this.ascTemplate()
    const desc = this.descTemplate()
    return {
      ...(asc ? { asc } : {}),
      ...(desc ? { desc } : {}),
    }
  })
}

/** 表头「文字 + 排序按钮」，up / down 两个图标按方向高亮，unsorted 时都是 muted。 */
@Component({
  selector: 'div[sortGlyphHeaderCell]',
  standalone: true,
  imports: [TableColumnSortButton, MoveUpIcon, MoveDownIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <ng-template #glyph let-state>
      <span class="inline-flex items-center -space-x-1.5">
        <svg
          moveUpIcon
          [class]="state.sorted === 'asc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'"
        ></svg>
        <svg
          moveDownIcon
          [class]="state.sorted === 'desc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'"
        ></svg>
      </span>
    </ng-template>
    <div class="flex items-center gap-1">
      <span>{{ label() }}</span>
      <span tableColumnSortButton [column]="column()" [icon]="icon"></span>
    </div>
  `,
})
export class SortGlyphHeaderCell {
  readonly label = input.required<string>()
  readonly column = input.required<ColumnLike>()
  private readonly glyphTemplate = viewChild<TemplateRef<{ sorted: string }>>('glyph')
  protected readonly icon: () => TableColumnControlIcon | undefined = () =>
    this.glyphTemplate() ?? undefined
}

/** 表头「文字 + 筛选面板」。 */
@Component({
  selector: 'div[filterHeaderCell]',
  standalone: true,
  imports: [TableColumnFilterPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div class="flex items-center gap-1">
      <span>{{ label() }}</span>
      <span tableColumnFilterPanel [column]="column()"></span>
    </div>
  `,
})
export class FilterHeaderCell {
  readonly label = input.required<string>()
  readonly column = input.required<ColumnLike>()
}

/** 表头「文字 + 排序按钮 + 筛选面板」。 */
@Component({
  selector: 'div[sortFilterHeaderCell]',
  standalone: true,
  imports: [TableColumnSortButton, TableColumnFilterPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div class="flex items-center gap-1">
      <span>{{ label() }}</span>
      <span tableColumnSortButton [column]="column()"></span>
      @if (filter()) {
        <span tableColumnFilterPanel [column]="column()"></span>
      }
    </div>
  `,
})
export class SortFilterHeaderCell {
  readonly label = input.required<string>()
  readonly column = input.required<ColumnLike>()
  readonly filter = input(false)
}

/** 列菜单表头：列名 + More 按钮触发的下拉菜单（策略可覆盖内置项）。 */
@Component({
  selector: 'div[columnMenuHeaderCell]',
  standalone: true,
  imports: [TableColumnMenu, MoreIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <ng-template #more><svg moreIcon class="size-4"></svg></ng-template>
    <div class="flex items-center gap-1">
      <span>{{ label() }}</span>
      <span
        tableColumnMenu
        [column]="column()"
        [table]="table()"
        [items]="items()"
        [strategies]="strategies()"
        [trigger]="more"
      ></span>
    </div>
  `,
})
export class ColumnMenuHeaderCell {
  readonly label = input.required<string>()
  readonly column = input.required<ColumnLike>()
  readonly table = input.required<any>()
  readonly items = input.required<readonly any[]>()
  readonly strategies = input<Partial<Record<string, any>>>()
}
