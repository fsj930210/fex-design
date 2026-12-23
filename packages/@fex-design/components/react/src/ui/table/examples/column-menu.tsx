import { defaultTableFeatures, useTable, type ColumnDef } from '@fex-design/react/ui/table'
import {
  Table,
  TableColumnMenu,
} from '@fex-design/react/ui/table'
import { MenuItem } from '@fex-design/react/ui/menu'
import { MoreIcon } from '@fex-design/react/icons/more'
import { useState } from 'react'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

export default function Example() {
  const [lastAction, setLastAction] = useState('点击表头的按钮打开菜单')
  let table: ReturnType<typeof useTable<typeof defaultTableFeatures, TablePerson>>
  // onHeaderCell 只透传 th 属性，不能替换 children；菜单放进列自身的 header 渲染函数。
  const menuHeader = (label: string) => ({ column }: { column: any }) => (
    <div className="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnMenu
        column={column}
        table={table as any}
        items={['pin', 'copy-name', 'visibility']}
        strategies={{
          'copy-name': {
            key: 'copy-name',
            render: ({ column }) => (
              <MenuItem value="copy-name" onClick={() => setLastAction(`已复制列名：${column.id}`)}>
                Copy column name
              </MenuItem>
            ),
          },
          pin: {
            key: 'pin',
            render: ({ column }) => (
              <MenuItem
                value="pin-first"
                onClick={() => {
                  column.pin('start')
                  setLastAction(`已固定「${column.id}」到左侧`)
                }}
              >
                Pin to start (自定义覆盖)
              </MenuItem>
            ),
          },
        }}
      >
        <MoreIcon className="size-4" aria-label={`${column.id} 列操作`} />
      </TableColumnMenu>
    </div>
  )
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: menuHeader('Name') },
    { accessorKey: 'department', header: menuHeader('Department') },
    { accessorKey: 'status', header: menuHeader('Status') },
  ]
  table = useTable({ data: people, columns, getRowId: (row) => row.id })

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{lastAction}</p>
      <ExampleFrame>
        <Table table={table} />
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">面板内容与触发方式解耦：TableColumnMenu（点击）和 TableColumnContextMenu（右键）共用 TableColumnMenuContent 与同一份策略注册表；自定义项只需注册一条 {'{ key, render }'}，覆盖内置项传同 key 的 strategies 即可。</p>
    </div>
  )
}
