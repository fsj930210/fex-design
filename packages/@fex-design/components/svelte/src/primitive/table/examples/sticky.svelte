<script lang="ts">
  import {
    TableCell,
    TableRow,
    useTable,
    defaultTableFeatures,
    type ColumnDef,
  } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, RenderTable, stickyData, type TablePerson } from './_table-example-utils'

  // 声明列宽：`size` 属于 column sizing feature（封装已预绑），列宽也由它提供 `column.getSize()`。
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 220 },
    { accessorKey: 'department', header: 'Department', size: 180 },
    { accessorKey: 'status', header: 'Status', size: 160 },
    {
      accessorKey: 'progress',
      header: 'Progress',
      size: 140,
      meta: { align: 'end' },
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]

  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({ data: stickyData, columns, getRowId: (row) => row.id })
  const average = $derived.by(() => {
    void table.store.get()
    const rows = table.getRowModel().rows
    return rows.length === 0
      ? 0
      : Math.round(rows.reduce((sum, row) => sum + row.original.progress, 0) / rows.length)
  })
</script>

<div class="w-full min-w-0 space-y-3">
  <p class="text-xs text-muted-foreground">
    <code>sticky</code> 是页面级吸顶：表格不再自建滚动视口（<code>scroll.y</code>{' '}
    不生效），表头相对外层滚动容器停放，<code>offsetHeader</code> 让出固定工具条的高度。
  </p>
  <ExampleFrame>
    <div class="h-72 overflow-auto rounded-md border border-border">
      <div
        class="sticky top-0 z-40 flex h-10 items-center gap-2 bg-muted-background px-3 text-xs text-muted-foreground"
      >
        外层工具条（40px，sticky top-0）
      </div>
      <RenderTable {table} scroll={{ x: 760 }} sticky={{ offsetHeader: 40 }} footerSticky>
        {#snippet footer()}
          <TableRow>
            <TableCell colspan={3}>合计行吸底（TableFooter sticky）</TableCell>
            <TableCell class="text-end font-semibold">{average}%</TableCell>
          </TableRow>
        {/snippet}
      </RenderTable>
    </div>
  </ExampleFrame>
</div>
