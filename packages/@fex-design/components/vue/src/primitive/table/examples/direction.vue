<script setup lang="ts">
import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/vue/primitive/table'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'
import RenderTable from './_table-render.vue'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
    meta: { align: 'end' },
  },
]

/** LTR 与 RTL：外层容器 dir 切换，列对齐与固定列偏移都走 CSS 逻辑属性自动镜像。 */
const table = useTable({ data: people, columns, getRowId: (row) => row.id })
const directions = ['ltr', 'rtl'] as const
</script>

<template>
  <div class="grid w-full gap-6 lg:grid-cols-2">
    <section
      v-for="direction in directions"
      :key="direction"
      class="grid min-w-0 gap-3 rounded-lg border p-4"
      :dir="direction"
    >
      <strong>{{ direction === 'ltr' ? 'LTR · 左到右' : 'RTL · 右到左' }}</strong>
      <ExampleFrame>
        <RenderTable :table="table" />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">外层容器 dir 切换，列对齐与固定列偏移都走 CSS 逻辑属性自动镜像。</p>
    </section>
  </div>
</template>
