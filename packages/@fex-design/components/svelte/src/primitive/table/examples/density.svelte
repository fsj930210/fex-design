<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import type { TableDensity } from '@fex-design/core/table/density'
  import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

  // 声明列宽：`size` 属于 column sizing feature（封装已预绑），列宽也由它提供 `column.getSize()`。
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 200 },
    { accessorKey: 'department', header: 'Department', size: 160 },
    { accessorKey: 'status', header: 'Status', size: 120 },
    {
      accessorKey: 'progress',
      header: 'Progress',
      size: 120,
      meta: { align: 'end' },
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]

  // 三档只改容器上的三个变量：行高、横向内边距、纵向内边距。`md` 就是默认值，
  // 所以老表格不传 `density` 时和以前完全一致。
  const densities: Array<{ value: TableDensity; label: string }> = [
    { value: 'sm', label: 'sm · 32px 行高' },
    { value: 'md', label: 'md · 40px 行高（默认）' },
    { value: 'lg', label: 'lg · 48px 行高' },
  ]

  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<div class="w-full min-w-0 space-y-4">
  <p class="text-xs text-muted-foreground">
    <code>density</code> 一次改 <code>--table-row-height</code>、<code>--table-cell-padding-x</code>、<code>--table-cell-padding-y</code>，列宽和列宽拖拽都不受影响；需要单独微调时仍可在容器上覆盖这三个变量。
  </p>
  {#each densities as item (item.value)}
    <div class="space-y-2">
      <p class="text-xs font-medium text-muted-foreground">{item.label}</p>
      <ExampleFrame>
        <RenderTable {table} density={item.value} />
      </ExampleFrame>
    </div>
  {/each}
</div>
