<script setup lang="ts">
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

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
    <Table :table="table" />
  </ExampleFrame>
</template>
