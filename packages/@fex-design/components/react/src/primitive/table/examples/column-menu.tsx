import { MenuItem } from '@fex-design/react/primitive/menu'
import {
  TableColumnMenu,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type TableColumnMenuAction,
} from '@fex-design/react/primitive/table'
import { MoreIcon } from '@fex-design/react/icons/more'
import { useState } from 'react'
import { ExampleFrame, people, RenderTable, type TablePerson } from './_table-example-utils'

/**
 * 自定义菜单项 = 一条策略。新增功能只加这一条，内容组件分发逻辑零改动。
 * 这里注册一条 "复制列名" 策略，并用 strategies 覆盖内置的 sort 项。
 */
function useActions() {
  const [lastAction, setLastAction] = useState('点击表头的按钮打开菜单')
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
      <MenuItem value="pin-first" onClick={() => {
        column.pin('start')
        setLastAction(`已固定「${column.id}」到左侧`)
      }}>
        Pin to start (自定义覆盖)
      </MenuItem>
    ),
  }
  return { lastAction, strategies: { 'copy-name': copyColumnName, pin: pinFirst } }
}

export default function Example() {
  const { lastAction, strategies } = useActions()
  let table: ReturnType<typeof useTable<typeof defaultTableFeatures, TablePerson>>
  // 菜单挂进列自身的 header 渲染函数：th 内是合法的 div，列宽按 colgroup 均分。
  // 用 wrapHeader 把 th 包进 div 会让浏览器把 div 提升出表格，表头竖排、列宽坍缩。
  const menuHeader = (label: string) => ({ column }: { column: any }) => (
    <div className="flex items-center gap-1">
      <span>{label}</span>
      <TableColumnMenu
        column={column}
        table={table}
        items={['pin', 'copy-name', 'visibility']}
        strategies={strategies}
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
        <RenderTable table={table} />
      </ExampleFrame>
      <p className="text-xs text-muted-foreground">面板内容与触发方式解耦：TableColumnMenu（点击）和 TableColumnContextMenu（右键）共用 TableColumnMenuContent 与同一份策略注册表；自定义项只需注册一条 {'{ key, render }'}，覆盖内置项传同 key 的 strategies 即可。</p>
    </div>
  )
}
