/// <reference types="vue/jsx" />
import type { ColumnDef, RowData, TableFeatures } from '@tanstack/vue-table'
import { defineComponent, h, type PropType, type VNodeChild } from 'vue'
import { ChevronDownIcon } from '@fex-design/vue/icons/chevron-down'
import { ChevronRightIcon } from '@fex-design/vue/icons/chevron-right'
import type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'

export type { TableExpandColumnConfig } from '@fex-design/core/table/use-table-options'

/** 展开列配置：渲染节点为 VNodeChild 的实例化。 */
export type ExpandColumnOptions = TableExpandColumnConfig<VNodeChild>

type ExpandRow = {
  id: string
  getCanExpand: () => boolean
  getIsExpanded: () => boolean
  getToggleExpandedHandler: () => () => void
}

const ExpandColumnCell = defineComponent({
  name: 'TableExpandCell',
  props: {
    row: { type: Object as PropType<ExpandRow>, required: true },
    ariaLabel: { type: String, required: true },
  },
  setup(props) {
    return () =>
      props.row.getCanExpand() ? (
        <button
          type="button"
          aria-label={`${props.ariaLabel} ${props.row.id}`}
          aria-expanded={props.row.getIsExpanded()}
          class="grid size-7 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
          onClick={props.row.getToggleExpandedHandler()}
        >
          {props.row.getIsExpanded() ? (
            <ChevronDownIcon class="size-4" />
          ) : (
            <ChevronRightIcon class="size-4" />
          )}
        </button>
      ) : null
  },
})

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
    cell: ({ row }: { row: ExpandRow }): VNodeChild => (
      <ExpandColumnCell row={row} ariaLabel={ariaLabel} />
    ),
  } as unknown as ColumnDef<TFeatures, TData>
}
