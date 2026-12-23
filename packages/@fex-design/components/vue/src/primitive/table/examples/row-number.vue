<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTable, type PaginationState } from '@fex-design/vue/primitive/table'
import { ExampleFrame, RenderTable, rowNumberData } from './_table-example-utils'
import { Radio, RadioGroup } from '@fex-design/vue/primitive/radio'
import TablePaginationBar from './_table-pagination-bar.vue'
import { createRowNumberColumns } from './row-number-parts'

const scope = ref<'page' | 'all'>('page')
const pagination = ref<PaginationState>({ pageIndex: 0, pageSize: 5 })
function setPagination(next: PaginationState | ((old: PaginationState) => PaginationState)) {
  pagination.value = typeof next === 'function' ? next(pagination.value) : next
}

const columns = computed(() => createRowNumberColumns(scope.value))

const table = useTable({
  data: rowNumberData,
  columns,
  getRowId: (row) => row.id,
  // 序号列由工厂提供（scope 切换），本例不传 rowNumber 组，避免自动插入第二列；客户端本地分页。
  pagination: {
    manualPagination: false,
    state: pagination,
    onPaginationChange: setPagination,
  },
})

function onScopeChange(value: unknown) {
  scope.value = value as 'page' | 'all'
}
function handleBarChange(value: { page: number; pageSize: number }) {
  setPagination({ pageIndex: value.page - 1, pageSize: value.pageSize })
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <RadioGroup
      orientation="horizontal"
      class="w-fit gap-3"
      :value="scope"
      @change="onScopeChange"
    >
      <label class="inline-flex items-center gap-2 text-sm">
        <Radio value="page" />
        当页序号
      </label>
      <label class="inline-flex items-center gap-2 text-sm">
        <Radio value="all" />
        全量序号
      </label>
    </RadioGroup>
    <ExampleFrame>
      <RenderTable :table="table" :scroll="{ x: 560 }" />
    </ExampleFrame>
    <TablePaginationBar
      :total="rowNumberData.length"
      :page="pagination.pageIndex + 1"
      :page-size="pagination.pageSize"
      @change="handleBarChange"
    />
    <p class="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
  </div>
</template>
