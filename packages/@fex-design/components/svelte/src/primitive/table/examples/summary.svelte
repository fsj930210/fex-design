<script lang="ts">
  import {
    TableCell,
    TableRow,
    getTableColumnPinStyles,
    useTable,
    defaultTableFeatures,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import { tablePinnedCellClassName } from '@fex-design/components-styles/table'
  import { ExampleFrame, RenderTable, summaryData, type TablePerson } from './_table-example-utils'

  // 合计行的列宽不另写一套：`TableColGroup` 已经声明了每列宽度，表尾单元格只要按同样的顺序、
  // 同样的 `colSpan` 排，宽度与表头就自动对齐。列宽合计要大于预览宽度，横向滚动时才能看出
  // 合计行里固定列的那一格跟着 pinned 一起停住。
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 300 },
    { accessorKey: 'department', header: 'Department', size: 240 },
    { accessorKey: 'status', header: 'Status', size: 200 },
    {
      accessorKey: 'progress',
      header: 'Progress',
      size: 200,
      meta: { align: 'end' },
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]

  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({
    data: summaryData,
    columns,
    getRowId: (row) => row.id,
    initialState: { columnPinning: { start: ['name'], end: [] } },
  })
  const rows = $derived.by(() => {
    void table.store.get()
    return table.getRowModel().rows
  })
  const average = $derived.by(() => {
    const total = rows.reduce((sum, row) => sum + row.original.progress, 0)
    return rows.length === 0 ? 0 : Math.round(total / rows.length)
  })
  // 固定列的合计单元格必须自己带 sticky 偏移与不透明底：`TableFooter` 只负责语义容器，
  // 拍平成一行的合计不会自动跟列一起固定。
  const pinnedColumn = $derived.by(() => {
    void table.store.get()
    return table.getColumn('name')
  })
</script>

<div class="w-full min-w-0 space-y-3">
  <p class="text-xs text-muted-foreground">
    合计行用 <code>TableFooter</code> + 普通 <code>TableRow</code> 表达（antd{' '}
    <code>Summary.Row</code> 的等价物），<code>sticky</code> 让它吸在滚动区底部；
    固定列的合计单元格用 <code>getTableColumnPinStyles(column)</code> 跟随偏移。
  </p>
  <ExampleFrame>
    <RenderTable {table} scroll={{ x: 940, y: 240 }} footerSticky>
      {#snippet footer()}
        <TableRow>
          <TableCell
            colspan={1}
            style={pinnedColumn === undefined
              ? undefined
              : getTableColumnPinStyles(pinnedColumn)}
            class={tablePinnedCellClassName}
          >
            Total · {rows.length} rows
          </TableCell>
          <TableCell colspan={2} ellipsis>Average progress</TableCell>
          <TableCell class="text-end font-semibold">{average}%</TableCell>
        </TableRow>
      {/snippet}
    </RenderTable>
  </ExampleFrame>
</div>
