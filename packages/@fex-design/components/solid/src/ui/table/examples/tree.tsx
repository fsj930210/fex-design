import { ExampleFrame, treeTableData, type Team } from './_table-example-utils'
import { getTableExpandedRowIds, getTableSubRows } from '@fex-design/core/table/tree'
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'

// 列宽来自 column sizing feature（封装已预绑，`size` 的类型和 `column.getSize()` 都由它提供）。
// 展开列自动插入到最前（size: 60）；子行仍按每层 20px 缩进。
const columns: ColumnDef<typeof defaultTableFeatures, Team>[] = [
  { accessorKey: 'name', header: 'Team', size: 260 },
  { accessorKey: 'lead', header: 'Lead', size: 180 },
  { accessorKey: 'headcount', header: 'Headcount', size: 120, meta: { align: 'end' } },
]

export function TreeExample() {
  const table = useTable<typeof defaultTableFeatures, Team>(() => ({
    data: treeTableData,
    columns,
    getSubRows: (row) => getTableSubRows(row),
    getRowId: (row) => row.id,
    // 整行点击切换展开（expandRowByClick）与子行缩进（indent）都内置；展开状态本地计算。
    expanded: { expandRowByClick: true, size: 60 },
    // `expanded: true` 会展开全部层级；只展开第一层就用 id 集合（antd `defaultExpandAllRows` 的等价物）。
    initialState: { expanded: getTableExpandedRowIds(treeTableData, { maxDepth: 1 }) },
  }))
  return (
    <div class="w-full min-w-0 space-y-3">
      <p className="text-xs text-muted-foreground">
        传 <code>children</code> 字段的树：<code>getSubRows</code> 交给 TanStack，<code>initialState.expanded</code> 决定默认展开几层（这里是第一层）。展开列自动插入到最前，
        子行按 <code>row.depth</code> 缩进。
      </p>
      <ExampleFrame>
        <Table table={table} />
      </ExampleFrame>
    </div>
  )
}
