<script setup lang="ts">
import { computed } from 'vue'
import TableColGroup from './_table-col-group.vue'
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
  defaultTableFeatures,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  FlexRender,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import { ExampleFrame, nestedData, type GroupPerson } from './_table-example-utils'

const EXPAND_COLUMN_ID = '__expand__'

const columns: ColumnDef<typeof defaultTableFeatures, GroupPerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }: any) => `${getValue<number>()}%`,
  },
]

const table = useTable({
  data: nestedData,
  columns,
  getSubRows: (row: GroupPerson) => row.children,
  getRowId: (row) => row.id,
  // 展开列由 useTable 自动插入到最前（沿用 __expand__ id）；展开状态本地计算。
  expanded: { id: EXPAND_COLUMN_ID },
  initialState: { expanded: { 'g-01': true } },
})

const rows = computed(() => table.getRowModel().rows.filter((row) => row.depth === 0))
const leafColumns = computed(() => getTableOrderedLeafColumns(table))
// 内嵌子表与 UI 层 childColumns 的 4 个数据列对齐（跳过最前的展开列）。
const childLeafColumns = computed(() => leafColumns.value.slice(1))

function visibleCells(row: any) {
  return getTableVisibleCells(table as any, row)
}
</script>

<template>
  <ExampleFrame>
    <TableRoot>
      <TableColGroup :columns="leafColumns" />
      <TableHeader>
        <TableRow v-for="group in table.getHeaderGroups()" :key="group.id">
          <TableHead v-for="header in group.headers" :key="header.id" :colspan="header.colSpan">
            <FlexRender v-if="!header.isPlaceholder" :header="header" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="row in rows" :key="row.id">
          <template v-for="cell in visibleCells(row)" :key="cell.id">
            <!-- 展开列按钮与内嵌子表同行，靠顶部对齐 -->
            <TableCell v-if="cell.column.id === EXPAND_COLUMN_ID" style="vertical-align: top">
              <FlexRender :cell="cell" />
            </TableCell>
            <!-- 与 UI 层一致：展开时 name cell 横跨所有数据列，其余列隐藏 -->
            <TableCell
              v-else-if="!(row.getIsExpanded() && row.subRows.length > 0 && cell.column.id !== 'name')"
              :colspan="row.getIsExpanded() && row.subRows.length > 0 ? columns.length : undefined"
            >
              <FlexRender :cell="cell" />
              <div
                v-if="row.getIsExpanded() && row.subRows.length > 0 && cell.column.id === 'name'"
                class="mt-3 p-2"
              >
                <TableRoot :scroll="{ x: 520 }">
                  <TableColGroup :columns="childLeafColumns" />
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Progress</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow v-for="subRow in row.subRows" :key="subRow.id">
                      <TableCell v-for="subCell in visibleCells(subRow).slice(1)" :key="subCell.id">
                        <FlexRender :cell="subCell" />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </TableRoot>
              </div>
            </TableCell>
          </template>
        </TableRow>
      </TableBody>
    </TableRoot>
  </ExampleFrame>
</template>
