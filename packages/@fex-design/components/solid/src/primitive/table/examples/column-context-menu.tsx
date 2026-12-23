import {
  TableColumnContextMenu,
  TableColumnSortButton,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/solid/primitive/table'
import { createSignal, type JSX } from 'solid-js'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

export function ColumnContextMenuExample() {
  const [lastAction, setLastAction] = createSignal('右键任意表头打开菜单')
  /** 表头「文字 + 排序按钮」写法；column 放宽为 any，与 sorting 示例的 sortHeader 同款。 */
  const sortHeader = (label: string) =>
    (props: { column: any }) => (
      <div class="flex items-center gap-1">
        <span>{label}</span>
        <TableColumnSortButton column={props.column} />
      </div>
    )
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      header: sortHeader('Name'),
    },
    {
      accessorKey: 'department',
      header: sortHeader('Department'),
    },
    {
      accessorKey: 'status',
      header: sortHeader('Status'),
    },
    {
      accessorKey: 'progress',
      header: sortHeader('Progress'),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]
  const table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({
    data: people,
    columns,
    getRowId: (row) => row.id,
    // 菜单里的 Sort 子项与表头排序按钮都要本地排序生效。
    sorting: { manualSorting: false },
  }))

  /** 每个表头都是右键触发区（整块 th 都能右键）。 */
  const wrapHeader = (
    header: any,
    renderHead: (extra?: Record<string, any>) => JSX.Element,
  ) => {
    const column = header.column
    return (
      <TableColumnContextMenu
        column={column as any}
        table={table}
        trigger={(props) => {
          const { type: _type, onContextMenu, ...rest } = props as Record<string, any>
          return renderHead({
            ...rest,
            onContextMenu: (event: MouseEvent) => {
              setLastAction(`已打开「${column.id}」列的右键菜单`)
              onContextMenu?.(event)
            },
          })
        }}
      />
    )
  }

  return (
    <div class="space-y-2">
      <p class="text-xs text-muted-foreground">{lastAction()}</p>
      <ExampleFrame>
        <RenderTable table={table} wrapHeader={wrapHeader} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">
        菜单项：Sort 子菜单（无排序 / 升序 / 降序，图标与表头排序按钮一致）、Pin column 子菜单（No
        Pin / Pin Left / Pin
        Right，当前项禁用）、左右移动、显隐子菜单、Autosize、重置尺寸、重置列。右键整块表头即可触发，也支持
        Shift + F10 / ContextMenu 键。
      </p>
    </div>
  )
}
