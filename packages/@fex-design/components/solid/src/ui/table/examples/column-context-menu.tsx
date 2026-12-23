import {
  Table,
  TableColumnSortButton,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type TableHeadAttrs,
} from '@fex-design/solid/ui/table'
import { createSignal } from 'solid-js'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

export function ColumnContextMenuExample() {
  const [lastAction, setLastAction] = createSignal('右键任意表头打开菜单')
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <div class="flex items-center gap-1">
          <span>Name</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
    },
    {
      accessorKey: 'department',
      header: ({ column }) => (
        <div class="flex items-center gap-1">
          <span>Department</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: ({ column }) => (
        <div class="flex items-center gap-1">
          <span>Status</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
    },
    {
      accessorKey: 'progress',
      header: ({ column }) => (
        <div class="flex items-center gap-1">
          <span>Progress</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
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

  return (
    <div class="space-y-2">
      <p class="text-xs text-muted-foreground">{lastAction()}</p>
      <ExampleFrame>
        <Table
          table={table}
          contextMenu
          onHeaderCell={(header) =>
            ({
              // Solid Table 的 contextMenu 把触发 props 直接展开到 th 上，捕获阶段监听即可记录打开动作。
              'oncapture:contextmenu': () =>
                setLastAction(`已打开「${header.column.id}」列的右键菜单`),
            }) as unknown as TableHeadAttrs
          }
        />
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
