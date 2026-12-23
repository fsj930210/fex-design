import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core'
import { injectFlexRenderContext, flexRenderComponent, type ColumnDef, type RowData, type TableFeatures } from '@tanstack/angular-table'
import { ChevronDownIcon } from '@fex-design/angular/icons/chevron-down'
import { ChevronRightIcon } from '@fex-design/angular/icons/chevron-right'
import type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'

export type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'

/** 展开列配置：Angular 自定义表头为 flexRender 认识的任意节点。 */
export type ExpandColumnOptions = TableExpandColumnConfig

type ExpandRow = {
  id: string
  getCanExpand: () => boolean
  getIsExpanded: () => boolean
  getToggleExpandedHandler: () => () => void
}

@Component({
  selector: 'div[tableExpandCell]',
  standalone: true,
  imports: [ChevronDownIcon, ChevronRightIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  templateUrl: './table-expand-cell.html',
})
export class TableExpandCell {
  protected readonly ctx = injectFlexRenderContext<{ row: ExpandRow }>()
  readonly ariaLabel = input('Toggle row')
  protected toggle() {
    this.ctx.row.getToggleExpandedHandler()()
  }
}

export function createExpandColumn<TFeatures extends TableFeatures, TData extends RowData>({
  id = '__expand__',
  size = 40,
  ariaLabel = 'Toggle row',
  header,
  indent = 20,
}: ExpandColumnOptions = {}) {
  return {
    id,
    size,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    header: header ?? '',
    // tree 缩进锚点：UI 渲染层读取 meta.treeIndent，给本列与第一个数据列按 row.depth 缩进。
    ...(indent === false ? {} : { meta: { treeIndent: indent } }),
    cell: () => flexRenderComponent(TableExpandCell, { inputs: { ariaLabel } }),
  } as unknown as ColumnDef<TFeatures, TData>
}
