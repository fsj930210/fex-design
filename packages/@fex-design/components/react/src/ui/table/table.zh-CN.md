# Table UI

## 用途

基于 Table Primitive 的表格渲染快捷组件。调用方先用 TanStack `useTable` 建好实例传入 `table`，Table 负责外壳组合（工具栏、分页区、表尾、空/加载态、外观），所有交互状态都由 TanStack 持有。

## 导入与用法

具名导入：从 `@fex-design/react/ui/table` 导入 `Table`、`useTable`、`defaultFeatureSet`、`TableColumnsPanel` 和类型。`useTable` 是全量 feature 预绑、`manual*` 默认 `true` 的封装入口；原始 TanStack 符号（`tableFeatures`、`ColumnDef` 等）仍从 `@tanstack/react-table` 导入。

```tsx
import { tableFeatures, useTable, type ColumnDef } from '@tanstack/react-table'
import { Table } from '@fex-design/react/ui/table'

const features = tableFeatures({})

export default function Example() {
  const columns: ColumnDef<typeof features, Person>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
  ]
  const table = useTable({ features, data: people, columns, getRowId: (row) => row.id })
  return <Table table={table} />
}
```

需要选择列、展开列、序号列时，在 `useTable` 的 `rowSelection` / `expanded` 组里传配置即可自动插入：组配置里的列配置键（`type`、`size`、`align`、`header`、`hideSelectAll`、`getCheckboxProps`、`getHeaderCheckboxProps`、`cell`、`expandRowByClick`）会整体交给列工厂，列位置、固定与宽度走组的 `column`（`SpecialColumnConfig`）。要精确控制列位置时仍可用 `createSelectionColumn` / `createExpandColumn` / `createRowNumberColumn` 工厂自行拼进 `columns`：

```tsx
import { createRowNumberColumn, Table } from '@fex-design/react/ui/table'

const columns = [
  createRowNumberColumn({ scope: 'all' }),
  { accessorKey: 'name', header: 'Name' },
]
const table = useTable({
  features,
  data: people,
  columns,
  getRowId: (row) => row.id,
  rowSelection: { type: 'checkbox', align: 'center' },
})
return <Table table={table} />
```

## 参数

| 参数名                                      | 类型                                                       | 默认值                     | 必填 | 说明                                                                                                                              |
| ------------------------------------------- | ---------------------------------------------------------- | -------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------- |
| table                                       | `ReactTable<TFeatures, TData>`                             | -                          | 是   | TanStack `useTable` 建好的实例，携带 data/columns/state；可同时传给 `TableColumnsPanel` 共享。                                    |
| pagination                                  | `boolean \| TablePaginationOptions`                        | `false`                    | 否   | 用 UI Pagination 渲染分页区；客户端总数自动计算，服务端模式需提供 `total`。`showTotal` 传 `(total) => ReactNode` 自定义总数内容。 |
| toolbar                                     | `ReactNode`                                                | -                          | 否   | 渲染在表格上方工具栏槽位的内容。                                                                                                  |
| caption                                     | `ReactNode`                                                | -                          | 否   | 表格标题内容。                                                                                                                    |
| footer                                      | `ReactNode \| TableFooterConfig`                           | -                          | 否   | 表格表尾内容；配置形式可声明单元格、跨列与对齐。                                                                                  |
| footerSticky                                | `boolean`                                                  | `false`                    | 否   | 把表尾吸在滚动区底部。                                                                                                            |
| empty                                       | `ReactNode \| false`                                       | `No data`                  | 否   | 空态内容；`false` 表示隐藏。                                                                                                      |
| loading                                     | `boolean \| TableLoadingProps`                             | `false`                    | 否   | body 区加载覆盖层，表头保持挂载。                                                                                                 |
| virtual                                     | `boolean \| TableVirtualOptions`                           | `false`                    | 否   | 虚拟化表体行。                                                                                                                    |
| scroll                                      | `TableScrollOptions`                                       | -                          | 否   | 滚动视口尺寸（`x` / `y`）。                                                                                                       |
| border / striped / hoverable                | `boolean`                                                  | `false` / `false` / `true` | 否   | 外观开关。                                                                                                                        |
| density                                     | `sm \| md \| lg`                                           | `md`                       | 否   | 行高与内边距预设。                                                                                                                |
| sticky                                      | `boolean \| TableStickyOptions`                            | `false`                    | 否   | 页面级吸顶表头。                                                                                                                  |
| ref                                         | `Ref<TableHandle>`                                         | -                          | 否   | 命令式句柄：`scrollTo` / `clearSelection` / `clearSort` / `clearFilter`。                                                            |
| onScroll                                    | `(position) => void`                                       | -                          | 否   | 滚动时回调 `{ top, left, max }`。                                                                                                  |
| onRow / onHeaderRow                         | `(target, index) => attributes \| undefined`               | -                          | 否   | 按行 / 表头行返回 native 属性与事件（onClick、onDoubleClick、onContextMenu、onMouseEnter/Leave 等）。                              |
| onCell / onHeaderCell                       | `(target) => attributes \| undefined`                      | -                          | 否   | 按单元格 / 表头返回 native 属性；onCell 还支持 colSpan/rowSpan/hidden（合并单元格）。                                             |
| classNames                                  | `TableClassNames`                                          | -                          | 否   | 按语义部件设置类名。                                                                                                              |
| styles                                      | `TableStyles`                                              | -                          | 否   | 按语义部件设置行内样式。                                                                                                          |

`data`、`columns`、`features` 以及所有 TanStack options（`state`、`initialState`、`onXxxChange`、`manualXxx`、`enableXxx`、`getSubRows`、`getRowId`、`columnResizeMode` 等）都在 `useTable` 里传，不经过 Table。

## 事件与受控状态

所有交互状态都由 TanStack 持有。受控用法在 `useTable` 里传 `state` 与对应的 `onXxxChange`，非受控用法传 `initialState`。分页区读 `table.state.pagination`，通过 `table.setPagination` 写回；表格 `pagination` 配置里的 `onChange` 也会被调用。

## 内容、原生属性与引用

`ColumnDef.header` / `ColumnDef.cell` 的渲染函数自己负责内容。表头控件（`TableColumnSortButton`、`TableColumnFilterPanel`、`TableColumnResizeHandle`、`TableColumnContextMenu`）已导出，供你在这些渲染函数里自行组合；表格不会自动注入控件。列固定走 `columnPinning` 配置或列菜单 `pin` 动作，不设表头按钮。根节点的原生 `div` 属性（`id`、`title`、`aria-*`、事件）会透传到外层容器。

`TableColumnsPanel` 作为独立组件导出，可放在任意位置，并传入同一个 `table` 实例。它支持自定义 `trigger` 内容、`showCheckbox` 控制显隐，以及 `enableReorder` / `showHandle` / `canDrop` 控制排序。

## 结构化样式

`classNames` 与 `styles` 支持 `root`、`toolbar`、`container`、`table`、`caption`、`header`、`headerRow`、`head`、`body`、`row`、`cell`、`footer`、`loading`、`empty`、`pagination`、`resizeHandle` 这些部件。`root` 是外层容器唯一的样式入口，不再单独接收 `className` / `style`。调用方经 `onRow` / `onCell` / `onHeaderCell` 传入的属性最后写入，优先级高于结构化样式。

## CSS 变量

Table UI 不新增 CSS 变量，继承 Table Primitive 的变量，如 `--table-radius`、`--table-row-height`、`--table-cell-padding-x`、`--table-cell-padding-y`、`--table-border-color`、`--table-header-background`、`--table-striped-background`、`--table-empty-height`。在组件容器上覆盖即可，默认值与内置外观一致。

## 注意事项

- 选择列、展开列、序号列优先用 `useTable` 的 `rowSelection` / `expanded` / `rowNumber` 组配置（自动插入、支持 getCheckboxProps / getHeaderCheckboxProps / cell / expandRowByClick 等完整配置）；要精确控制列位置再用 `createXxxColumn` 工厂自行拼进 `columns`，工厂从本入口导入。序号列表头默认「序号」。
- Table 只接一个 `table` 实例，不再提供自管模式，也不注入任何结构列或表头控件。

## 示例

basic、appearance、selection、row-number、sorting、filtering、pagination、columns-panel、pinning、expansion、sizing、editing、states、virtual、direction、css-variables、semantic-styles。
