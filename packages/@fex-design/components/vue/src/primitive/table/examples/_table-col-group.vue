<script setup lang="ts">
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'

defineOptions({ name: 'TableColGroup' })

const props = defineProps<{
  columns: readonly any[]
  columnWindow?: VirtualColumnWindow
}>()

// 拖动过程中要读当前尺寸；columnDef.size 只是初始值，
// 用它会让 onChange 模式的列宽在界面上纹丝不动。
function colStyle(column: any) {
  const size = column.getSize?.() ?? column.columnDef?.size
  if (!size) return undefined
  return { width: typeof size === 'number' ? `${size}px` : size }
}

function visibleColumns() {
  const window = props.columnWindow
  return window?.virtualized ? props.columns.slice(window.start, window.end) : props.columns
}

function widthStyle(width: number) {
  return { width: `${width}px` }
}
</script>

<template>
  <colgroup>
    <col
      v-if="props.columnWindow?.virtualized && props.columnWindow.leadingWidth > 0"
      aria-hidden="true"
      :style="widthStyle(props.columnWindow.leadingWidth)"
    />
    <col v-for="column in visibleColumns()" :key="column.id" :style="colStyle(column)" />
    <col
      v-if="props.columnWindow?.virtualized && props.columnWindow.trailingWidth > 0"
      aria-hidden="true"
      :style="widthStyle(props.columnWindow.trailingWidth)"
    />
  </colgroup>
</template>
