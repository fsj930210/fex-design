<script setup lang="ts">
import { ref } from 'vue'
import { useTable } from '@fex-design/vue/primitive/table'
import { ExampleFrame, people, RenderTable } from './_table-example-utils'
import { createColumnContextMenuParts } from './column-context-menu-parts'

const lastAction = ref('右键任意表头打开菜单')

// 表头菜单与渲染逻辑放在 TSX；table 通过 getTable 读取，避免模块作用域固化。
let table: any
const parts = createColumnContextMenuParts(
  () => table,
  (message) => {
    lastAction.value = message
  },
)
const columns = parts.columns
const wrapHeader = parts.wrapHeader
table = useTable({
  data: people,
  columns,
  getRowId: (row) => row.id,
  // 菜单里的 Sort 子项与表头排序按钮都要本地排序生效。
  sorting: { manualSorting: false },
})

</script>

<template>
  <div class="space-y-2">
    <p class="text-xs text-muted-foreground">{{ lastAction }}</p>
    <ExampleFrame>
      <RenderTable :table="table" :wrap-header="wrapHeader" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      菜单项：Sort 子菜单（无排序 / 升序 / 降序，图标与表头排序按钮一致）、Pin column 子菜单（No
      Pin / Pin Left / Pin
      Right，当前项禁用）、左右移动、显隐子菜单、Autosize、重置尺寸、重置列。右键整块表头即可触发，也支持
      Shift + F10 / ContextMenu 键。
    </p>
  </div>
</template>
