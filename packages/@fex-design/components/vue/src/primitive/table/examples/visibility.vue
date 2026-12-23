<script setup lang="ts">
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/primitive/table'
import { TableColumnsPanel } from '@fex-design/vue/primitive/table'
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

const table = useTable({
  data: managedPeople,
  columns,
  getRowId: (row) => row.id,
})
</script>

<template>
  <div class="space-y-2">
    <TableColumnsPanel
      :table="table"
      trigger="Visible columns"
      title="Visible columns"
      :enable-reorder="false"
      :show-handle="false"
    />
    <ExampleFrame>
      <RenderTable :table="table" :scroll="{ x: 880 }" />
    </ExampleFrame>
  </div>
</template>
