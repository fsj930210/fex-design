<script setup lang="ts">
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  FlexRender,
} from '@fex-design/vue/primitive/table'
import { computed, type StyleValue } from 'vue'
import TableColGroup from './_table-col-group.vue'
import {
  dragOverlayContainerClassName,
  dragOverlayTableClassName,
} from './_table-drag-overlay'

defineOptions({ name: 'TableColumnDragOverlay' })

const props = defineProps<{
  table: any
  columnId: string
  style?: StyleValue
}>()

const header = computed(() =>
  (props.table.getFlatHeaders() as any[]).find((item) => item.column.id === props.columnId),
)
const column = computed(() => props.table.getColumn?.(props.columnId))
const rows = computed(() =>
  (props.table.getRowModel().rows as any[]).map((row) => ({
    row,
    cell: (row.getAllCellsByColumnId() as Record<string, any>)[props.columnId],
  })),
)
</script>

<template>
  <div
    data-slot="table-column-drag-overlay"
    :class="dragOverlayContainerClassName"
    :style="[props.style, { height: 'auto' }]"
  >
    <table :class="dragOverlayTableClassName">
      <TableColGroup :columns="column ? [column] : []" />
      <TableHeader>
        <TableRow>
          <TableHead v-if="header"><FlexRender :header="header" /></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <template v-for="entry in rows" :key="entry.row.id">
          <TableRow v-if="entry.cell">
            <TableCell><FlexRender :cell="entry.cell" /></TableCell>
          </TableRow>
        </template>
      </TableBody>
    </table>
  </div>
</template>
