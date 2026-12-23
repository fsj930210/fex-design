import type { ColumnDef, RowData, TableFeatures } from '@tanstack/react-table'
import { ChevronDownIcon } from '@fex-design/react/icons/chevron-down'
import { ChevronRightIcon } from '@fex-design/react/icons/chevron-right'
import type { ReactNode } from 'react'
import type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'

export type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'

/** 展开列配置：渲染节点为 ReactNode 的实例化。 */
export type ExpandColumnOptions = TableExpandColumnConfig<ReactNode>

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
    cell: ({
      row,
    }: {
      row: {
        id: string
        getCanExpand: () => boolean
        getIsExpanded: () => boolean
        getToggleExpandedHandler: () => () => void
      }
    }) =>
      row.getCanExpand() ? (
        <button
          type="button"
          aria-label={`${ariaLabel} ${row.id}`}
          aria-expanded={row.getIsExpanded()}
          className="grid size-7 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
          onClick={row.getToggleExpandedHandler()}
        >
          {row.getIsExpanded() ? (
            <ChevronDownIcon className="size-4" />
          ) : (
            <ChevronRightIcon className="size-4" />
          )}
        </button>
      ) : null,
  } as unknown as ColumnDef<TFeatures, TData>
}
