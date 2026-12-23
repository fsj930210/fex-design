<script setup lang="ts">
import { computed } from 'vue'
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/primitive/table'
import { cn } from '@fex-design/utils'
import RenderTable from './_table-render.vue'
import type { TablePerson } from './_table-data-core'
import { createElementRefFactory } from './_table-element-ref'

const props = defineProps<{
  tableId: string
  title: string
  rows: TablePerson[]
  sortable: any
}>()

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

const data = computed(() => props.rows)
const table = useTable({
  data,
  columns,
  getRowId: (row: TablePerson) => row.id,
})

const containerProps = props.sortable.getContainerProps(props.tableId)
const containerClass = computed(() =>
  cn('min-w-0 flex-1 rounded-lg border p-3', containerProps.className as string | undefined),
)
const elementRef = createElementRefFactory()

function getRowProps(row: any) {
  const id = String(row.id)
  const itemProps = props.sortable.getItemProps(id, props.tableId)
  return {
    ...itemProps,
    ref: elementRef(`row:${props.tableId}:${id}`, (element) => {
      ;(itemProps.ref as ((el: unknown) => void) | undefined)?.(element)
      return () => (itemProps.ref as ((el: unknown) => void) | undefined)?.(null)
    }),
    // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，避免 tr + td 嵌套 transform 翻倍。
    class: cn('cursor-grab touch-none'),
  }
}

function getCellProps(cell: any) {
  const id = String(cell.row.id)
  return {
    ref: elementRef(`cell:${props.tableId}:${cell.id}`, (element) =>
      props.sortable.registerMotionTarget(id, element),
    ),
    style: props.sortable.getMotionStyle(id),
  }
}
</script>

<template>
  <section v-bind="containerProps" :class="containerClass">
    <strong class="mb-2 block text-sm">{{ props.title }}</strong>
    <RenderTable :table="table" :get-row-props="getRowProps" :get-cell-props="getCellProps" />
  </section>
</template>
