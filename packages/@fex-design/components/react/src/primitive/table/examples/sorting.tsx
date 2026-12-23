import { useState } from 'react'
import {
  defaultTableFeatures,
  useTable,
  TableColumnSortButton,
  type ColumnDef,
} from '@fex-design/react/primitive/table'
import { ArrowDownIcon } from '@fex-design/react/icons/arrow-down'
import { ArrowUpIcon } from '@fex-design/react/icons/arrow-up'
import { MoveDownIcon } from '@fex-design/react/icons/move-down'
import { MoveUpIcon } from '@fex-design/react/icons/move-up'
import type { ReactNode } from 'react'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

/** 表头「文字 + 排序按钮」的写法：按钮不参与省略，文字长了由 `TableHead ellipsis` 处理。 */
function sortHeader(label: string, control: (column: any) => ReactNode) {
  return ({ column }: { column: any }) => (
    <div className="flex items-center gap-1">
      <span>{label}</span>
      {control(column)}
    </div>
  )
}

export function SortingExample() {
  const [multi, setMulti] = useState(false)
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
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
          icon={{ asc: <ArrowUpIcon className="size-4" />, desc: <ArrowDownIcon className="size-4" /> }}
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
          icon={({ sorted }) => (
            <span className="inline-flex items-center -space-x-1.5">
              <MoveUpIcon
                className={sorted === 'asc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'}
              />
              <MoveDownIcon
                className={
                  sorted === 'desc' ? 'size-3 text-primary' : 'size-3 text-muted-foreground'
                }
              />
            </span>
          )}
        />
      )),
    },
    { accessorKey: 'status', header: 'Status' },
  ]
  const table = useTable({
    data: people,
    columns,
    // 排序组：manualSorting 改 false 切客户端排序（封装默认 true 走服务端）。
    sorting: {
      // 单列 / 多列互斥：多列只是把 enableMultiSort 打开，点击追加不需要按 Shift。
      enableMultiSort: multi,
      // 关掉「必须按 Shift 才算追加」的默认推断：多列模式下直接点第二列就叠加。
      // enableMultiSort 为 false 时 getCanMultiSort 返回 false，这个事件不会被当成多列。
      isMultiSortEvent: () => true,
      manualSorting: false,
    },
    getRowId: (row) => row.id,
  })
  return (
    <ExampleFrame>
      <div className="mb-3 flex items-center gap-3 text-xs">
        <button
          type="button"
          className="shrink-0 whitespace-nowrap rounded border border-border px-2 py-1"
          onClick={() => {
            setMulti((value) => !value)
            table.setSorting([])
          }}
        >
          {multi ? '多列排序' : '单列排序'}
        </button>
        <span className="text-muted-foreground">
          {multi
            ? '依次点击多个表头叠加排序，无需按 Shift。'
            : '点击表头切换升序 / 降序 / 取消，再次点击其他列会替换当前排序。'}
        </span>
      </div>
      <RenderTable table={table} />
    </ExampleFrame>
  )
}
