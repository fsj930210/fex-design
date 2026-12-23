<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import { TableColumnsPanel } from '@fex-design/svelte/primitive/table'
  import {
    ExampleFrame,
    managedPeople,
    RenderTable,
    type ManagedPerson,
  } from './_table-example-utils'

  const columns: ColumnDef<typeof defaultTableFeatures, ManagedPerson>[] = [
    {
      header: 'Identity',
      columns: [
        { accessorKey: 'name', header: 'Name' },
        { accessorKey: 'role', header: 'Role' },
        { accessorKey: 'email', header: 'Email' },
      ],
    },
    {
      header: 'Organization',
      columns: [
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'location', header: 'Location' },
      ],
    },
    {
      header: 'Work',
      columns: [
        { accessorKey: 'status', header: 'Status' },
        { accessorKey: 'progress', header: 'Progress' },
      ],
    },
  ]
  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({
    data: managedPeople,
    columns,
    getRowId: (row) => row.id,
  })
</script>

<div class="space-y-2">
  <TableColumnsPanel
    {table}
    trigger="Column order"
    title="Column order"
    showCheckbox={false}
  />
  <ExampleFrame>
    <RenderTable {table} scroll={{ x: 880 }} />
  </ExampleFrame>
</div>
