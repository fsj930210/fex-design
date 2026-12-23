<script setup lang="ts">
import { ref } from 'vue'
import { useTable } from '@fex-design/vue/primitive/table'
import { ExampleFrame, people, RenderTable } from './_table-example-utils'
import { createColumnMenuParts } from './column-menu-parts'

const lastAction = ref('点击表头的按钮打开菜单')

// 菜单渲染逻辑放在 TSX；table 通过 getTable 读取，避免模块作用域固化。
let table: any
const parts = createColumnMenuParts(
  () => table,
  (message) => {
    lastAction.value = message
  },
)
const columns = parts.columns
table = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<template>
  <div class="space-y-2">
    <p class="text-xs text-muted-foreground">{{ lastAction }}</p>
    <ExampleFrame>
      <RenderTable :table="table" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">面板内容与触发方式解耦：TableColumnMenu（点击）和 TableColumnContextMenu（右键）共用 TableColumnMenuContent 与同一份策略注册表；自定义项只需注册一条 { key, render }，覆盖内置项传同 key 的 strategies 即可。</p>
  </div>
</template>
