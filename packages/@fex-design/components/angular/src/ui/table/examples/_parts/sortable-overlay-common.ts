/**
 * 拖拽跟随浮层的共享外壳：样式、挂到 body、列宽声明与 colgroup。
 * 与 React `_table-dnd-overlay.tsx` / `_table-col-group.tsx` 对齐。
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import { tableContainerClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'

export type OverlayStyle = Record<string, string | number | undefined>

/**
 * 浮层外壳：只复刻可见表结构，不需要 UI Table 的滚动容器和边框；
 * 描边交给 ring，避免边框从内容盒里扣掉 1px×2 后让预览列宽与原表对不上。
 */
export const overlayClassName = cn(
  tableContainerClassName,
  'w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70',
)

/** 把浮层宿主挪到 document.body，避免被祖先的 transform / overflow 影响；销毁时放回原位。 */
export function portalToBody(element: HTMLElement): () => void {
  const originalParent = element.parentNode
  const target = element.ownerDocument.body
  if (originalParent !== target) target.appendChild(element)
  return () => {
    if (originalParent && element.parentNode !== originalParent) originalParent.appendChild(element)
  }
}

/** 表格的 colgroup：声明每一列的宽度；原表和拖拽浮层必须用同一份声明。 */
@Component({
  selector: 'colgroup[sortableColGroup]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (column of columns(); track column.id) {
      <col [style.width]="width(column)" />
    }
  `,
})
export class SortableColGroup {
  readonly columns = input.required<readonly any[]>()

  protected width(column: any): string | null {
    // 拖动过程中要读当前尺寸；columnDef.size 只是初始值，用它会让预览列宽纹丝不动。
    const size = column.getSize?.() ?? column.columnDef?.size
    if (typeof size === 'number') return `${size}px`
    return typeof size === 'string' && size ? size : null
  }
}
