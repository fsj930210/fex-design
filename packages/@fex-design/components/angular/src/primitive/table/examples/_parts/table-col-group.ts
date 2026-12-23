/**
 * 表格的 colgroup：声明每一列的宽度。
 *
 * 原表和拖拽浮层必须用同一份声明：table-fixed 布局会把声明宽度摊到表格总宽上，
 * 两边输入不同（浮层少一个 colgroup、或列集合不同），列边界就算出来也不一样，
 * 浮层里的文字就会整列错位。
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core'
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import { getTableColumnWidth } from './table-render-helpers'

@Component({
  selector: 'colgroup[tableColGroup]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (columnWindow()?.virtualized && columnWindow()!.leadingWidth > 0) {
      <col aria-hidden="true" [style.width.px]="columnWindow()!.leadingWidth" />
    }
    @for (column of visibleColumns(); track column.id) {
      <col [style.width]="width(column)" />
    }
    @if (columnWindow()?.virtualized && columnWindow()!.trailingWidth > 0) {
      <col aria-hidden="true" [style.width.px]="columnWindow()!.trailingWidth" />
    }
  `,
})
export class TableColGroup {
  readonly columns = input.required<readonly any[]>()
  readonly columnWindow = input<VirtualColumnWindow | undefined>(undefined)

  protected readonly visibleColumns = computed(() => {
    const window = this.columnWindow()
    return window?.virtualized ? this.columns().slice(window.start, window.end) : this.columns()
  })

  protected width(column: any): string | null {
    // 拖动过程中要读当前尺寸；columnDef.size 只是初始值，
    // 用它会让 onChange 模式的列宽在界面上纹丝不动。
    return getTableColumnWidth(column)
  }
}
