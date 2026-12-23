<script setup lang="ts">
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/ui/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]
const table = useTable({ data: people, columns, getRowId: (row: TablePerson) => row.id })
</script>

<template>
  <ExampleFrame>
    <Table :table="table" />
  </ExampleFrame>
</template>
