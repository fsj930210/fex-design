/// <reference types="vue/jsx" />
import { ArrowDownIcon } from '@fex-design/vue/icons/arrow-down'
import { ArrowUpIcon } from '@fex-design/vue/icons/arrow-up'
import { MoveDownIcon } from '@fex-design/vue/icons/move-down'
import { MoveUpIcon } from '@fex-design/vue/icons/move-up'
import {
  TableColumnSortButton,
  defaultTableFeatures,
  type ColumnDef,
} from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'

/** 表头「文字 + 排序按钮」：按钮不参与省略，文字长了由列 `meta.ellipsis` 处理。 */
function sortHeader(label: string, control: (column: any) => any) {
  return ({ column }: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      {control(column)}
    </div>
  )
}

/** 排序示例的列定义：三种表头控件写法都用 JSX 表达。 */
export function createSortingColumns(): ColumnDef<typeof defaultTableFeatures, TablePerson>[] {
  return [
    {
      accessorKey: 'name',
      // 默认三态箭头：升序 / 降序 / 取消，点击方向与顺序由 TanStack 决定。
      header: sortHeader('Name', (column) => <TableColumnSortButton column={column} />),
    },
    {
      accessorKey: 'progress',
      // icon 传对象：三态各给节点，没给的态回落内置箭头。
      header: sortHeader('Progress', (column) => (
        <TableColumnSortButton
          column={column}
          icon={{ asc: <ArrowUpIcon class="size-4" />, desc: <ArrowDownIcon class="size-4" /> }}
        />
      )),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
    {
      accessorKey: 'department',
      // icon 传函数：up / down 两个图标各自按方向高亮，unsorted 时都是 muted。
      header: sortHeader('Department', (column) => (
        <TableColumnSortButton
          column={column}
          icon={({ sorted }: { sorted: 'none' | 'asc' | 'desc' }) => (
            <span class="inline-flex items-center -space-x-1.5">
              <MoveUpIcon
                class={sorted === 'asc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'}
              />
              <MoveDownIcon
                class={sorted === 'desc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'}
              />
            </span>
          )}
        />
      )),
    },
    { accessorKey: 'status', header: 'Status' },
  ]
}

/** 排序工具栏：切换单列/多列说明，状态由 SFC 传入。 */
export function renderSortingToolbar(multi: boolean, onToggle: () => void) {
  return (
    <div class="flex items-center gap-3 text-xs">
      <button
        type="button"
        class="shrink-0 whitespace-nowrap rounded border border-border px-2 py-1"
        onClick={onToggle}
      >
        {`${multi ? '多列排序' : '单列排序'}`}
      </button>
      <span class="text-muted-foreground">
        {multi
          ? '依次点击多个表头叠加排序，无需按 Shift。'
          : '点击表头切换升序 / 降序 / 取消，再次点击其他列会替换当前排序。'}
      </span>
    </div>
  )
}
