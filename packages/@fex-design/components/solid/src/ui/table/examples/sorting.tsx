import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/solid/ui/table'
import { createSignal, type JSX } from 'solid-js'
import { Table, TableColumnSortButton } from '@fex-design/solid/ui/table'
import { MoveDownIcon } from '@fex-design/solid/icons/move-down'
import { MoveUpIcon } from '@fex-design/solid/icons/move-up'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

// 与 @fex-design/solid/icons/arrow-up|arrow-down 同一图形；这两个图标的包导出尚未开放，
// 先在示例内联一份，导出补齐后可直接换回 `@fex-design/solid/icons/arrow-up` 等导入。
function ArrowUpIcon(props: JSX.SvgSVGAttributes<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      {...props}
    >
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  )
}

function ArrowDownIcon(props: JSX.SvgSVGAttributes<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      {...props}
    >
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </svg>
  )
}

/** 表头「文字 + 排序按钮」的写法：按钮不参与省略，文字长了由列 `meta.ellipsis` 处理。 */
function sortHeader(label: string, control: (column: any) => JSX.Element) {
  return ({ column }: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      {control(column)}
    </div>
  )
}

export function SortingExample() {
  const [multi, setMulti] = createSignal(false)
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
          icon={({ sorted }) => (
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
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: people,
    columns,
    // 排序组：manualSorting 改 false 切客户端排序（封装默认 true 走服务端）。
    sorting: {
      // 单列 / 多列互斥：多列只是把 enableMultiSort 打开，点击追加不需要按 Shift。
      enableMultiSort: multi(),
      // 关掉「必须按 Shift 才算追加」的默认推断：多列模式下直接点第二列就叠加。
      // enableMultiSort 为 false 时 getCanMultiSort 返回 false，这个事件不会被当成多列。
      isMultiSortEvent: () => true,
      manualSorting: false,
    },
    getRowId: (row) => row.id,
  }))
  const toolbar = (
    <div class="flex items-center gap-3 text-xs">
      <button
        type="button"
        class="shrink-0 whitespace-nowrap rounded border border-border px-2 py-1"
        onClick={() => {
          setMulti((value) => !value)
          table.setSorting([])
        }}
      >
        {multi() ? '多列排序' : '单列排序'}
      </button>
      <span class="text-muted-foreground">
        {multi()
          ? '依次点击多个表头叠加排序，无需按 Shift。'
          : '点击表头切换升序 / 降序 / 取消，再次点击其他列会替换当前排序。'}
      </span>
    </div>
  )
  return (
    <ExampleFrame>
      <Table table={table} toolbar={toolbar} />
    </ExampleFrame>
  )
}
