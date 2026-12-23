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
import type { ColumnBlock } from './_table-group-dnd'

defineOptions({ name: 'TableBlockDragOverlay' })

const props = defineProps<{
  table: any
  block: ColumnBlock
  style?: StyleValue
}>()

const headers = computed(() =>
  props.block.columnIds
    .map((id) => (props.table.getFlatHeaders() as any[]).find((item) => item.column.id === id))
    .filter(Boolean),
)
const columns = computed(() =>
  props.block.columnIds.map((id) => props.table.getColumn?.(id)).filter(Boolean),
)
const rows = computed(() =>
  (props.table.getRowModel().rows as any[]).map((row) => ({
    row,
    cells: row.getAllCellsByColumnId() as Record<string, any>,
  })),
)
</script>

<template>
  <div
    data-slot="table-group-drag-overlay"
    :class="dragOverlayContainerClassName"
    :style="[props.style, { height: 'auto' }]"
  >
    <table :class="dragOverlayTableClassName">
      <TableColGroup :columns="columns" />
      <TableHeader>
        <TableRow>
          <TableHead v-if="props.block.columnIds.length > 1" :colspan="props.block.columnIds.length">
            {{ props.block.label }}
          </TableHead>
        </TableRow>
        <TableRow>
          <TableHead v-for="header in headers" :key="header.column.id">
            <FlexRender :header="header" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="entry in rows" :key="entry.row.id">
          <template v-for="id in props.block.columnIds" :key="id">
            <TableCell v-if="entry.cells[id]"><FlexRender :cell="entry.cells[id]" /></TableCell>
          </template>
        </TableRow>
      </TableBody>
    </table>
  </div>
</template>
