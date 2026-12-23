<script setup lang="ts">
import {
  TableBody,
  TableCell,
  TableRow,
  getTableOrderedLeafColumns,
  FlexRender,
} from '@fex-design/vue/primitive/table'
import { computed, onMounted, onUpdated, ref, type StyleValue } from 'vue'
import { snapOverlayToRow } from './_table-row-dnd'
import TableColGroup from './_table-col-group.vue'
import {
  dragOverlayContainerClassName,
  dragOverlayTableClassName,
} from './_table-drag-overlay'

defineOptions({ name: 'TableRowDragOverlay' })

const props = defineProps<{
  table: any
  rowId: string
  style?: StyleValue
  snap?: boolean
}>()

const overlayEl = ref<HTMLElement | null>(null)
const applySnap = () => {
  if (props.snap && overlayEl.value) snapOverlayToRow(overlayEl.value, props.rowId)
}
onMounted(applySnap)
onUpdated(applySnap)

const row = computed(() =>
  (props.table.getRowModel().rows as any[]).find((item) => item.id === props.rowId),
)
const orderedColumns = computed(() => getTableOrderedLeafColumns(props.table) as any[])
const entries = computed(() => {
  const currentRow = row.value
  if (!currentRow) return []
  const cells = currentRow.getAllCellsByColumnId() as Record<string, any>
  return orderedColumns.value
    .map((column) => cells[column.id])
    .filter(Boolean)
    .map((cell: any) => ({
      cell,
      style:
        cell.column.id === 'name' && currentRow.depth > 0
          ? { paddingLeft: `${16 + currentRow.depth * 20}px` }
          : undefined,
    }))
})
</script>

<template>
  <div
    v-if="row"
    ref="overlayEl"
    data-slot="table-row-drag-overlay"
    :class="dragOverlayContainerClassName"
    :style="props.style"
  >
    <table :class="dragOverlayTableClassName">
      <TableColGroup :columns="orderedColumns" />
      <TableBody>
        <TableRow>
          <TableCell v-for="entry in entries" :key="entry.cell.id" :style="entry.style">
            <FlexRender :cell="entry.cell" />
          </TableCell>
        </TableRow>
      </TableBody>
    </table>
  </div>
</template>
