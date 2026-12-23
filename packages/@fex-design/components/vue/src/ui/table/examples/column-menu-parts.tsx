/// <reference types="vue/jsx" />
import { MenuItem } from '@fex-design/vue/ui/menu'
import { MoreIcon } from '@fex-design/vue/icons/more'
import {
  TableColumnMenu,
  defaultTableFeatures,
  type ColumnDef,
  type TableColumnMenuAction,
} from '@fex-design/vue/ui/table'
import type { TablePerson } from './_table-example-utils'

type Features = typeof defaultTableFeatures
type MenuAction = TableColumnMenuAction<Features, TablePerson>

/**
 * 列菜单示例的全部渲染逻辑放在这里：动作项、表头按钮都用 JSX 表达。
 * `table` 与 `report` 由 SFC 传入，避免把表格实例固化在模块作用域。
 */
export function createColumnMenuParts(
  getTable: () => any,
  report: (message: string) => void,
): { columns: ColumnDef<Features, TablePerson>[] } {
  const copyColumnName: MenuAction = {
    key: 'copy-name',
    render: ({ column }) => (
      <MenuItem
        value="copy-name"
        onClick={() => report(`已复制列名：${column.id}`)}
      >
        Copy column name
      </MenuItem>
    ),
  }
  const pinFirst: MenuAction = {
    key: 'pin',
    render: ({ column }) => (
      <MenuItem
        value="pin-first"
        onClick={() => {
          column.pin('start')
          report(`已固定「${column.id}」到左侧`)
        }}
      >
        Pin to start (自定义覆盖)
      </MenuItem>
    ),
  }
  const strategies: Partial<Record<string, MenuAction>> = {
    'copy-name': copyColumnName,
    pin: pinFirst,
  }

  // Vue Table 的 onHeaderCell 只透传 th 属性、不支持替换 children；改由列 header 渲染函数组合表头内容。
  function menuHeader(label: string) {
    return ({ column }: { column: any }) => (
      <div class="flex items-center gap-1">
        <span>{label}</span>
        <TableColumnMenu
          column={column}
          table={getTable()}
          items={['pin', 'copy-name', 'visibility']}
          strategies={strategies as any}
          v-slots={{
            default: () => (
              <button
                type="button"
                aria-label={`${column.id} 列操作`}
                class="inline-flex size-6 items-center justify-center"
              >
                <MoreIcon class="size-4" />
              </button>
            ),
          }}
        />
      </div>
    )
  }

  return {
    columns: [
      { accessorKey: 'name', header: menuHeader('Name') },
      { accessorKey: 'department', header: menuHeader('Department') },
      { accessorKey: 'status', header: menuHeader('Status') },
    ] as ColumnDef<Features, TablePerson>[],
  }
}
