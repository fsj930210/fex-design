<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      header: 'Identity',
      columns: [
        { accessorKey: 'name', header: 'Name' },
        { accessorKey: 'department', header: 'Department' },
      ],
    },
    {
      header: 'Work metrics',
      columns: [
        { accessorKey: 'status', header: 'Status' },
        { accessorKey: 'progress', header: 'Progress' },
      ],
    },
  ]
  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<ExampleFrame>
  <RenderTable {table} />
</ExampleFrame>
