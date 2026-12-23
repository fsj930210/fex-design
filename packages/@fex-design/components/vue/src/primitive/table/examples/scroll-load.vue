<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/primitive/table'
import { ExampleFrame, type TablePerson } from './_table-example-utils'
import RenderTable from './_table-render.vue'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

const PAGE_SIZE = 8
const TOTAL = 40

function makePage(offset: number): TablePerson[] {
  return Array.from({ length: Math.min(PAGE_SIZE, TOTAL - offset) }, (_, index) => {
    const n = offset + index + 1
    return {
      id: `sl-${n}`,
      name: `Person ${n}`,
      department: ['Engineering', 'Platform', 'Research'][n % 3]!,
      status: (['active', 'paused', 'invited'] as const)[n % 3]!,
      progress: (n * 7) % 100,
    }
  })
}

/** 滚动加载更多：onScroll 触底追加数据，无分页器。触底阈值/去重/hasMore 都是用户业务。 */
const rows = ref<TablePerson[]>(makePage(0))
const loading = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
const table = useTable({ data: rows, columns, getRowId: (row) => row.id })
const hasMore = computed(() => rows.value.length < TOTAL)

function loadMore() {
  if (loading.value || !hasMore.value || timer) return
  loading.value = true
  timer = setTimeout(() => {
    rows.value = [...rows.value, ...makePage(rows.value.length)]
    loading.value = false
    timer = null
  }, 400)
}

function handleScrollChange({ top, max }: { top: number; left: number; max: number }) {
  if (max - top < 40) loadMore()
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div class="w-full min-w-0 space-y-2">
    <ExampleFrame>
      <RenderTable
        :table="table"
        :scroll="{ y: 240 }"
        :loading="loading"
        :on-scroll="handleScrollChange"
      />
    </ExampleFrame>
    <p class="text-xs text-muted-foreground">
      滚动到底部 40px 内触发加载，延迟 400ms 模拟请求；已加载 {{ rows.length }}/{{ TOTAL }}
      行。onScroll 提供 top / max，触底阈值与 hasMore 是业务判断。
    </p>
  </div>
</template>
