import {
  Table,
  TableColumnMenu,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type TableColumnMenuAction,
} from '@fex-design/solid/ui/table'
import { MenuItem } from '@fex-design/solid/ui/menu'
import { MoreIcon } from '@fex-design/solid/icons/more'
import { createSignal } from 'solid-js'
import { ExampleFrame, people, type TablePerson } from './_table-example-utils'

export function ColumnMenuExample() {
  const [lastAction, setLastAction] = createSignal('点击表头的按钮打开菜单')
  let table: ReturnType<typeof useTable<typeof defaultTableFeatures, TablePerson>>
  const copyColumnName: TableColumnMenuAction<typeof defaultTableFeatures, TablePerson> = {
    key: 'copy-name',
    render: ({ column }) => (
      <MenuItem value="copy-name" onClick={() => setLastAction(`已复制列名：${column.id}`)}>
        Copy column name
      </MenuItem>
    ),
  }
  const pinFirst: TableColumnMenuAction<typeof defaultTableFeatures, TablePerson> = {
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
  }
  const strategies = { 'copy-name': copyColumnName, pin: pinFirst }
  // Solid 不能在 onHeaderCell 里替换表头 children，改用列的 header 渲染函数把菜单挂进表头。
  const menuHeader = (label: string) => ({ column }: { column: any }) => (
    <div class="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnMenu
        column={column}
        table={table}
        items={['pin', 'copy-name', 'visibility']}
        strategies={strategies as any}
      >
        <MoreIcon class="size-4" aria-label={`${column.id} 列操作`} />
      </TableColumnMenu>
    </div>
  )
  const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
    { accessorKey: 'name', header: menuHeader('Name') },
    { accessorKey: 'department', header: menuHeader('Department') },
    { accessorKey: 'status', header: menuHeader('Status') },
  ]
  table = useTable<typeof defaultTableFeatures, TablePerson>(() => ({ data: people, columns, getRowId: (row) => row.id }))

  return (
    <div class="space-y-2">
      <p class="text-xs text-muted-foreground">{lastAction()}</p>
      <ExampleFrame>
        <Table table={table} />
      </ExampleFrame>
      <p class="text-xs text-muted-foreground">面板内容与触发方式解耦：TableColumnMenu（点击）和 TableColumnContextMenu（右键）共用 TableColumnMenuContent 与同一份策略注册表；自定义项只需注册一条 {'{ key, render }'}，覆盖内置项传同 key 的 strategies 即可。</p>
    </div>
  )
}
