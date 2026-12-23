<script setup lang="ts">
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/primitive/table'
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

const table = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<template>
  <ExampleFrame>
    <RenderTable :table="table" />
  </ExampleFrame>
</template>
