<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
    { accessorKey: 'status', header: 'Status' },
    {
      accessorKey: 'progress',
      header: 'Progress',
      cell: ({ getValue }) => `${getValue<number>()}%`,
      meta: { align: 'end' },
    },
  ]

  /** LTR 与 RTL：外层容器 dir 切换，列对齐与固定列偏移都走 CSS 逻辑属性自动镜像。 */
  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<div class="grid w-full gap-6 lg:grid-cols-2">
  {#each ['ltr', 'rtl'] as const as direction (direction)}
    <section class="grid min-w-0 gap-3 rounded-lg border p-4" dir={direction}>
      <strong>{direction === 'ltr' ? 'LTR · 左到右' : 'RTL · 右到左'}</strong>
      <ExampleFrame>
        <RenderTable {table} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">外层容器 dir 切换，列对齐与固定列偏移都走 CSS 逻辑属性自动镜像。</p>
    </section>
  {/each}
</div>
