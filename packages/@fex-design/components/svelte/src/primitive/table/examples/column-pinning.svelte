<script lang="ts">
  import { useTable, defaultTableFeatures, type ColumnDef } from '@fex-design/svelte/primitive/table'
  import {
    ExampleFrame,
    pinnedColumnData,
    RenderTable,
    type PinnedColumnPerson,
  } from './_table-example-utils'

  // 列宽合计 1820：start 180 + 中间 1640。
  const columns: ColumnDef<typeof defaultTableFeatures, PinnedColumnPerson>[] = [
    { accessorKey: 'name', header: 'Name', size: 180 },
    { accessorKey: 'department', header: 'Department', size: 140 },
    { accessorKey: 'email', header: 'Email', size: 260 },
    { accessorKey: 'role', header: 'Role', size: 150 },
    { accessorKey: 'level', header: 'Level', size: 130 },
    { accessorKey: 'location', header: 'Location', size: 160 },
    { accessorKey: 'joined', header: 'Joined', size: 150 },
    { accessorKey: 'projects', header: 'Projects', size: 130 },
    { accessorKey: 'team', header: 'Team', size: 140 },
    { accessorKey: 'timezone', header: 'Timezone', size: 150 },
    { accessorKey: 'progress', header: 'Progress', size: 110 },
    { accessorKey: 'status', header: 'Status', size: 120 },
  ]

  // 封装 useTable：features 全量预绑、manual* 默认 true（服务端默认），纯渲染场景一行配置。
  const table = useTable({
    data: pinnedColumnData,
    columns,
    getRowId: (row) => row.id,
    initialState: {
      columnPinning: { start: ['name'], end: [] },
    },
  })
</script>

<div class="w-full min-w-0 space-y-2">
  <ExampleFrame>
    <RenderTable {table} scroll={{ x: 1820 }} />
  </ExampleFrame>
  <p class="text-xs text-muted-foreground">Name 固定在左侧，其余列可横向滚动查看。</p>
</div>
