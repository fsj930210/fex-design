<script setup lang="ts">
import { computed } from 'vue'
import { Pagination } from '../pagination'
import { RenderValue } from '../../primitive/table/helpers/render-value'
import type { TablePaginationOptions } from './table-types'

defineOptions({ name: 'TablePagination' })

const props = defineProps<{
  table: any
  options: boolean | TablePaginationOptions
}>()

const config = computed<TablePaginationOptions>(() =>
  props.options === true || props.options === false ? {} : props.options,
)

// total / onChange / showTotal / classNames 由本层消费，其余 Pagination 选项原样透传。
const displayProps = computed<Record<string, unknown>>(() => {
  const {
    total: _total,
    onChange: _onChange,
    showTotal: _showTotal,
    classNames: _classNames,
    ...display
  } = config.value
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(display)) {
    if (value !== undefined) result[key] = value
  }
  return result
})

const paginationState = computed<{ pageIndex: number; pageSize: number }>(() => {
  const table = props.table
  const state = table?.atoms?.pagination?.get?.() ?? table?.getState?.()?.pagination
  return { pageIndex: state?.pageIndex ?? 0, pageSize: state?.pageSize ?? 10 }
})

const resolvedTotal = computed(() => {
  const configured = config.value.total
  if (configured !== undefined) return configured
  return (
    props.table?.getFilteredRowModel?.()?.rows?.length ??
    props.table?.getRowModel?.()?.rows?.length ??
    0
  )
})

const showTotalFn = computed(() => {
  const showTotal = config.value.showTotal
  return typeof showTotal === 'function' ? showTotal : null
})

const mergedClassNames = computed(() => config.value.classNames)
const showTotal = computed(() => Boolean(showTotalFn.value ?? config.value.showTotal))

function handleChange(value: { page: number; pageSize: number }) {
  props.table?.setPagination?.({ pageIndex: value.page - 1, pageSize: value.pageSize })
  config.value.onChange?.(value)
}
</script>

<template>
  <Pagination
    v-bind="displayProps"
    :total="resolvedTotal"
    :page="paginationState.pageIndex + 1"
    :page-size="paginationState.pageSize"
    :class-names="mergedClassNames"
    :show-total="showTotal"
    @change="handleChange"
  >
    <template v-if="showTotalFn" #total="{ snapshot }">
      <RenderValue :value="showTotalFn(snapshot.total)" />
    </template>
  </Pagination>
</template>
