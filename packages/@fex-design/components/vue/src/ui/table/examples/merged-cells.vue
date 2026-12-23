<script setup lang="ts">
import { ExampleFrame, mergedData, type MergedRow } from './_table-example-utils'
import { Table, defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/ui/table'

const columns: ColumnDef<typeof defaultTableFeatures, MergedRow>[] = [
  {
    id: 'name-group',
    header: 'Name',
    meta: { span: { rowSpan: 2 } },
    columns: [{ accessorKey: 'name', header: '', meta: { span: { hidden: true } } }],
  },
  {
    id: 'contact-group',
    header: 'Contact',
    columns: [
      { accessorKey: 'email', header: 'Email', meta: { ellipsis: true } },
      { accessorKey: 'phone', header: 'Phone' },
    ],
  },
  {
    id: 'status-group',
    header: 'Status',
    meta: { span: { rowSpan: 2 } },
    columns: [{ accessorKey: 'status', header: '', meta: { span: { hidden: true } } }],
  },
]

const table = useTable({ data: mergedData, columns })

function onCell(cell: any) {
  const row = cell.row.original as MergedRow
  if ((cell.column.id === 'name' || cell.column.id === 'status') && row.span2)
    return { rowSpan: 2 }
  if ((cell.column.id === 'name' || cell.column.id === 'status') && row.covered)
    return { hidden: true }
  return undefined
}
</script>

<template>
  <ExampleFrame>
    <Table :table="table" :scroll="{ x: 560 }" border striped :on-cell="onCell" />
  </ExampleFrame>
</template>
