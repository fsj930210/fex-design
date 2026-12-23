<script setup lang="ts">
import { computed, ref } from 'vue'
import { ExampleFrame, rowNumberData } from './_table-example-utils'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/vue/ui/radio'
import { Table, useTable, type OnChangeFn, type PaginationState } from '@fex-design/vue/ui/table'
import { createRowNumberColumns } from './row-number-parts'

const scope = ref<'page' | 'all'>('page')
const pagination = ref<PaginationState>({ pageIndex: 0, pageSize: 5 })
const columns = computed(() => createRowNumberColumns(scope.value))
const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
  pagination.value =
    typeof updater === 'function' ? updater(pagination.value) : updater
}
const table = useTable({
  data: rowNumberData,
  columns,
  getRowId: (row) => row.id,
  // 序号列由工厂提供（scope 切换），本例不传 rowNumber 组，避免自动插入第二列；客户端本地分页。
  pagination: {
    manualPagination: false,
    state: pagination,
    onPaginationChange,
  },
})

function onScopeChange(value: RadioValue) {
  scope.value = value as 'page' | 'all'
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
      <Table
        :table="table"
        :pagination="{
          total: rowNumberData.length,
          pageSizeOptions: [5, 10, 20],
          showSizeChanger: true,
          showTotal: true,
          showQuickJumper: true,
        }"
        :scroll="{ x: 560 }"
      />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">createRowNumberColumn 默认表头「序号」、当页从 1 重新数；scope: 'all' 跨页连续。排序、筛选后都按当前显示顺序重排，编号不跟原始数据下标走。</p>
  </div>
</template>
