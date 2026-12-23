<script setup lang="ts">
import { ExampleFrame, RenderTable, rowPinData } from './_table-example-utils'
import { useTable } from '@fex-design/vue/primitive/table'
import { createRowPinColumns } from './row-pinning-parts'

const columns = createRowPinColumns()

const table = useTable({
  data: rowPinData,
  columns,
  getRowId: (row) => row.id,
  initialState: {
    // 两行固定到顶部会按 pin 顺序堆叠，底部固定从下往上排。
    rowPinning: { top: ['r-02', 'r-11'], bottom: ['r-14'] },
  },
})
</script>

<template>
  <ExampleFrame>
    <RenderTable :table="table" :scroll="{ x: 844, y: 280 }" />
    <p class="mt-2 text-xs text-muted-foreground">
      r-02 与 r-11 被抽出滚动区，固定在表头下方（按 pin 顺序堆叠），r-14
      固定在底部；中间行照常滚动。点行尾的图钉可以把任意行固定到顶部或取消。
    </p>
  </ExampleFrame>
</template>
