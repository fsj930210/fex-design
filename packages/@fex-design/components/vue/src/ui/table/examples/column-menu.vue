<script setup lang="ts">
import { ref } from 'vue'
import { Table, useTable } from '@fex-design/vue/ui/table'
import { ExampleFrame, people } from './_table-example-utils'
import { createColumnMenuParts } from './column-menu-parts'

const lastAction = ref('点击表头的按钮打开菜单')

// 菜单渲染逻辑放在 TSX：表头按钮通过 getTable 读取实例（避免模块作用域固化）。
let table: any
const columns = createColumnMenuParts(
  () => table,
  (message) => {
    lastAction.value = message
  },
).columns
table = useTable({ data: people, columns, getRowId: (row) => row.id })
</script>

<template>
  <div class="space-y-2">
    <p class="text-xs text-muted-foreground">{{ lastAction }}</p>
    <ExampleFrame>
      <Table :table="table" />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">面板内容与触发方式解耦：TableColumnMenu（点击）和 TableColumnContextMenu（右键）共用 TableColumnMenuContent 与同一份策略注册表；自定义项只需注册一条 { key, render }，覆盖内置项传同 key 的 strategies 即可。</p>
  </div>
</template>
