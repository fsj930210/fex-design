import type { ColumnDef, RowData, TableFeatures } from '@tanstack/svelte-table'
import { renderComponent } from '@tanstack/svelte-table'
import type { Snippet } from 'svelte'
import type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'
import ExpandColumnCell from './expand-column-cell.svelte'

export type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'

/** 展开列配置：渲染节点为 Snippet 的实例化；表头额外允许字符串。 */
export type ExpandColumnOptions = TableExpandColumnConfig<Snippet> & {
  header?: Snippet | string
}

export function createExpandColumn<TFeatures extends TableFeatures, TData extends RowData>({
  id = '__expand__',
  size = 40,
  ariaLabel = 'Toggle row',
  header,
  indent = 20,
}: ExpandColumnOptions = {}): ColumnDef<TFeatures, TData> {
  return {
    id,
    size,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    header: header ?? '',
    // tree 缩进锚点：UI 渲染层读取 meta.treeIndent，给本列与第一个数据列按 row.depth 缩进。
    ...(indent === false ? {} : { meta: { treeIndent: indent } }),
    cell: ({ row }: any) =>
      renderComponent(ExpandColumnCell, { row, ariaLabel } as never),
  } as unknown as ColumnDef<TFeatures, TData>
}

