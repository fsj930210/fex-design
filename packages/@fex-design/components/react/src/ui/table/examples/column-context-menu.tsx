import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import { Table, TableColumnSortButton } from '@fex-design/react/ui/table'
import { startTransition, useState } from 'react'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

export function ColumnContextMenuExample() {
  const [lastAction, setLastAction] = useState('右键任意表头打开菜单')
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <div className="flex items-center gap-1">
          <span>Name</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
    },
    {
      accessorKey: 'department',
      header: ({ column }) => (
        <div className="flex items-center gap-1">
          <span>Department</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: ({ column }) => (
        <div className="flex items-center gap-1">
          <span>Status</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
    },
    {
      accessorKey: 'progress',
      header: ({ column }) => (
        <div className="flex items-center gap-1">
          <span>Progress</span>
          <TableColumnSortButton column={column as any} />
        </div>
      ),
      cell: ({ getValue }) => `${getValue<number>()}%`,
    },
  ]
  const table = useTable({
    data: people,
    columns,
    // 菜单里的排序项点击后本地生效：关掉服务端默认。
    sorting: { manualSorting: false },
    getRowId: (row) => row.id,
  })

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{lastAction}</p>
      <ExampleFrame>
        <Table
          table={table}
          contextMenu
          onHeaderCell={(header) => ({
            onContextMenuCapture: () => startTransition(() => setLastAction(`已打开「${header.column.id}」列的右键菜单`)),
          })}
        />
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">
        菜单项：Sort 子菜单（无排序 / 升序 / 降序，图标与表头排序按钮一致）、Pin column 子菜单（No
        Pin / Pin Left / Pin
        Right，当前项禁用）、左右移动、显隐子菜单、Autosize、重置尺寸、重置列。右键整块表头即可触发，也支持
        Shift + F10 / ContextMenu 键。
      </p>
    </div>
  )
}
