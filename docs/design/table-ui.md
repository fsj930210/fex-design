# Table UI 设计文档

> **后续修订（本文成文后）**：UI `Table` 的入参模式已统一为「外部实例」单一模式——调用方用 TanStack `useTable` 建实例传入必填的 `table` prop，Table 不再自管状态、不再提供 `selectable`/`expandable`/`rowNumber` 三个插列开关，也不再继承 TanStack options（`data`/`columns`/`features`/`state`/`initialState`/`onXxxChange` 等一律在 `useTable` 里传）。选择/展开/序号列改用 `createSelectionColumn`/`createExpandColumn`/`createRowNumberColumn` 工厂由调用方自行拼进 `columns`，顺序自定。下文涉及这三处旧设计的段落为历史记录，以本节及现行 `table.zh-CN.md` / `docs/api/ui/table.json` 为准。

> 状态：关键决策已人工确认（见 §7），本文只设计 **React UI 层**。
>
> 已确认决策：移除 Primitive 的 `TableRoot as Table` 别名（已在代码中完成）；TanStack 的类型与 `useTable` / `tableFeatures` 一律从 `@tanstack/react-table` 导入，UI 直接依赖 TanStack，不从 Primitive 重导出；本轮只落地 React，其他四框架后续按同一契约跟进。
>
> 依据：`docs/conventions/README.md`、`component-contract.md`、`code-organization.md`、`styling.md`、`typescript-api.md`、`docs-pipeline.md`、`example-conventions.md`、`frameworks/react.md`，以及 `docs/skills/ui-docs/SKILL.md`（UI 文档只写公开面、不泄露 Primitive/core）。

## 1. 范围与非目标

- 目标：基于已基本完成的 `@fex-design/react/primitive/table`，提供一个**数据驱动的单个 `Table` 快捷组件**。调用方传 `data` + `columns` + TanStack 原生 options，就能得到一张带默认渲染管线和可选工具栏/分页的表格；表头内容沿用列定义里的组合写法。
- 本次交付范围：React UI 入口、示例、双语组件文档、API JSON、MDX、manifest、package exports。
- 非目标：
  - 不新建第二套 Table 状态、ColumnDef 模型、row model 或 CSS 变量体系。
  - 不做 `pro` 层、不做内置 locale、不做 `tableLayout: auto`、不做 `column.responsive`（理由见 `docs/design/table-antd-parity.md` §3）。
  - 不在 UI 里发请求、做权限判断、创建应用根或渲染 portal 宿主。
  - 本轮只做 React UI；其他四框架后续按同一公开契约跟进，不在本轮实现。

## 2. 先看了什么：仓库现有 UI 的设计范式

设计前逐项查看了已有 UI 实现、设计文档和文档格式，结论如下（这些是本设计的约束来源，不是凭空发明）：

| 参照                                                                     | 现有做法                                                                                                                                           | 对本设计的约束                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docs/design/listbox-ui.md`、`react/src/ui/listbox`                      | UI 是**单个数据驱动组件**：`options` → Primitive 部件；不接 `children` 拼装；不重做键盘/ARIA/状态；结构化样式键与真实部件一一对应                  | Table UI 也只暴露一个 `Table`，`data`/`columns` 是唯一数据入口；不暴露 `TableRoot` 让调用方继续拼部件                                                                                                                                                                                                                                |
| `react/src/ui/select`、`ui/select/select.md`                             | `options` + `fieldNames` 映射；不定义自己的 CSS 变量，复用 Input/Popover 变量                                                                      | Table UI 不新增 `--table-ui-*`，复用 `--table-*` 与 Pagination 的 `--pagination-*`                                                                                                                                                                                                                                                   |
| `react/src/ui/tree/index.tsx`                                            | 单个 `Tree`，内部调 Primitive 的 `useTree`；从 Primitive 重导出 hooks / features / 类型；`classNames`、`styles` 用对象形态；复杂内容用 render prop | Table UI 只从 Primitive 重导出 **Primitive 自有**的 helper / 类型（列工厂、DnD hooks 等）和列级组合控件（表头排序/筛选控件，供调用方在 `ColumnDef.header` 里用）；TanStack 的 `useTable` / `tableFeatures` / `ColumnDef` 等一律从 `@tanstack/react-table` 直接导入（已确认为该包的直接依赖）；不重导出表格结构部件（`TableRoot` 等） |
| `react/src/ui/pagination/pagination.tsx`、`pagination.md`                | 组合 `PaginationRoot` + 内容/页码/导航/选择器部件；core 持状态；UI 只做布局开关与结构化样式                                                        | Table UI 的分页区走 UI `Pagination`，页码状态仍来自 TanStack，不在 UI 里再造一份                                                                                                                                                                                                                                                     |
| `react/src/ui/card/index.tsx`、`card.md`                                 | 用语义 props（`title`/`footer`）与 `xxxProps` 映射到 Primitive 部件；无独立逻辑的部件可以直接 re-export                                            | Table 的 `caption`/`footer` 走同样的语义 props；有状态/交互协议的 Primitive 部件不在 UI 入口转发                                                                                                                                                                                                                                     |
| `docs/design/dialog-ui.md`                                               | 默认结构 + UI prop → Primitive 组合的映射表；默认区域可用 `null`/自定义节点关掉；事件参数不改                                                      | 本文 §3.2 给出同样的映射表；`toolbar={null}`、`pagination={false}` 可关掉默认区域                                                                                                                                                                                                                                                    |
| `docs/design/table-primitive-design.md` §17、§18；`table-antd-parity.md` | Primitive 明确把「默认 selection 列、toolbar、pagination、sizing 和视觉布局」留给 UI；配置式 antd 巨 props 被明确否决                              | Table UI 只做这些默认组合，不引入 antd 式 `dataSource` 巨配置或 `components` 内部覆盖钩子                                                                                                                                                                                                                                            |

反例（明确不做）：把 `TableRoot` / `TableHeader` / `TableBody` / `TableCell` 原样从 UI 入口导出，让调用方写 `<TableRoot><TableHeader>…`，那等于 UI 没做事，且与 Listbox 设计文档中推翻的错误实现同型。

## 3. Primitive / UI 边界与组合决策

### 3.1 职责划分

**Primitive 继续负责（UI 不重复实现）**

- TanStack `useTable` 连接、feature 注册、`state` / `initialState` / `onXxxChange` / `Updater` 语义。
- 原子部件 `TableRoot`、`TableHeader`、`TableBody`、`TableRow`、`TableHead`、`TableCell`、`TableFooter`、`TableCaption`。
- 行为部件：`TableColumnSortButton`、`TableColumnFilterTrigger`、`TableColumnFilterPanel`、`TableColumnResizeHandle`、`TableColumnsPanel`、`TableColumnContextMenu`、`TableVirtualBody`。
- 列工厂 `createSelectionColumn`、`createExpandColumn`、`createRowNumberColumn`（序号列），以及 `getTable*`、`useTableColumnDnd`、`useTableRowDnd` 等纯逻辑/适配器。序号列的 `header` 由 Primitive 提供且可配置（默认即「序号」）、`scope: 'page' | 'all'` 当页/全量、排序筛选后按当前显示顺序重排；UI 不再重设表头默认值，直接透传工厂 options。
- `--table-*` 变量、pinned/seam/斑马纹/loading/空态样式类（`components/styles/src/table.ts`）。

**UI 负责（且只负责这些）**

1. 从 `@tanstack/react-table` 直接导入并调用 `useTable`，把 options 原样交给它；UI 不保存 table state。TanStack 类型与函数不经 Primitive 转发。
2. 把 TanStack 输出渲染成默认 DOM 管线（见 §3.2），复用 `examples/_table-render.tsx` / `_table-col-group.tsx` / `_table-render-helpers.ts` 的既有写法，把它们从「示例私有 helper」变成 UI 实现文件；**算法与样式类保持完全一致**，不改行为。
3. 把 `rowNumber` / `selectable` / `expandable` 映射为调用 Primitive 列工厂并**插到调用方 `columns` 前面**（位置固定为 expand → selection → rowNumber → 业务列；调用方需要自定义顺序时用 Primitive）。序号列直接透传 Primitive 工厂 options，表头沿用其默认「序号」，用户可通过 `header` 覆盖。
4. 决定默认空态、工具栏区域和分页区域的布局。表头内容不自动注入控件：调用方在 `ColumnDef.header` 里组合 Primitive 表头控件（写法与 Primitive 示例一致），UI 只负责渲染。
5. 提供结构化样式 `classNames` / `styles`。

**UI 明确不做**

- 不新增 `rowSelection`、`expanded`、排序/筛选/分页等任何状态；不提供 `defaultPage`、`sortingValue` 这类第二套受控 API。
- 不把 TanStack `ColumnDef` 改名成 `TableColumnDef`，不包装 `TableState`。
- 不自己写 `<th>` / `<td>` 等价 DOM 来替代 Primitive 部件；`colgroup` 是为 `table-fixed` 服务的布局节点，Primitive 没有对应部件，保留为 UI 布局实现。
- UI 示例只 import `@fex-design/react/ui/table`，不 import Primitive 或 `src/**`。

### 3.2 UI prop → Primitive 组合映射

| UI 层输入                                                                                                           | 落到 Primitive / 现有组件                                                                                                                                                                                 | 状态归属                                                  |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `data` / `columns` / `state` / `initialState` / `onXxxChange` / `features` / row models / `enableXxx` / `manualXxx` | 原样传给 TanStack `useTable`                                                                                                                                                                              | TanStack                                                  |
| `table`（可选）                                                                                                     | 传入外部 TanStack 实例时不再自建，供 `TableColumnsPanel` 等独立组件共享                                                                                                                                   | 调用方持有                                                |
| `getRowId`                                                                                                          | 原样传给 TanStack `useTable`；UI 不提供 `rowKey` 便捷 prop（TanStack 已有，不造第二套）                                                                                                                   | TanStack                                                  |
| `expandable`                                                                                                        | `createExpandColumn(...)`，返回标准 `ColumnDef` 插到列首                                                                                                                                                  | TanStack `expanded`                                       |
| `selectable`                                                                                                        | `createSelectionColumn(...)`，插到 expand 之后                                                                                                                                                            | TanStack `rowSelection`                                   |
| `rowNumber`                                                                                                         | `createRowNumberColumn(options)`，插到 selection 之后（最终顺序 expand → selection → rowNumber → 业务列）；表头默认「序号」由 Primitive 提供，options 原样透传                                            | TanStack 显示行序 + `pagination`                          |
| `columns[].header`                                                                                                  | 调用方在列定义里组合 `TableColumnSortButton` / `TableColumnFilterPanel` / `TableColumnContextMenu` 等 Primitive 控件，UI 从 UI 入口重导出这些控件供使用；UI 不扫描能力自动注入。列固定走 `columnPinning` 配置或列菜单 `pin` 策略 | TanStack `sorting` / `columnFilters` / `columnPinning` 等 |
| `columns[].header` + `TableColumnResizeHandle`                                                                      | 列定义里显式渲染 resize handle，`onChange` / `onEnd` 原样保留                                                                                                                                             | TanStack `columnSizing`                                   |
| 列面板                                                                                                              | 不作为 `Table` 的 prop，而是从 UI 入口**独立导出 `TableColumnsPanel` 组件**；用户自己决定把它放在哪里（工具栏内、表格上方、任意容器），并把 `table` 实例传给它                                            | TanStack `columnVisibility` / `columnOrder`               |
| `pagination`                                                                                                        | 工具栏外的分页区渲染 UI `Pagination`，受控值取 `table.getState().pagination`，`onChange` 调 `table.setPagination`                                                                                         | TanStack `pagination`                                     |
| `empty`                                                                                                             | 无行时在 `TableBody` 内渲染一行 `TableCell colSpan={可见列数}`，内容与 `tableEmptyClassName` 同示例                                                                                                       | 无状态                                                    |
| `loading` / `border` / `striped` / `density` / `sticky` / `hoverable` / `scroll` / `scrollRef` / `onScrollChange`   | 直接透传 `TableRoot`                                                                                                                                                                                      | Primitive                                                 |
| `virtual`                                                                                                           | 用 `TableVirtualBody` 替换 `TableBody`，其余管线不变                                                                                                                                                      | TanStack Virtual                                          |
| `footer` / `footerSticky`                                                                                           | `TableFooter` + `TableRow` / `TableFooter sticky`                                                                                                                                                         | 无状态                                                    |
| `getRowProps` / `getCellProps` / `getHeaderProps`                                                                   | 与计算出的 pinned / align / 省略样式合并后落到对应部件，**用户 props 最后写入**                                                                                                                           | 无状态                                                    |

### 3.3 默认渲染结构

```text
用户自行组合区（UI 外壳之外）                    ← 例如 <TableColumnsPanel table={...} />，位置由用户决定
div[data-slot="table-ui"]                       ← UI 布局外壳（classNames.root / styles.root 落点）
├─ div[data-slot="table-toolbar"]?              ← toolbar 节点（不含列面板）
├─ TableRoot                                    ← Primitive：容器 / 滚动 / <table>
│  ├─ TableCaption?                             ← caption prop
│  ├─ colgroup                                  ← UI 布局：column.getSize() 宽度
│  ├─ TableHeader                               ← 分组表头按 start/center/end 拼接
│  │  └─ TableRow[] → TableHead[]               ← 内容来自列定义的 header renderer（含调用方自选的控件）
│  ├─ TableBody | TableVirtualBody              ← pinned 行分三段 tbody；空态一行跨列
│  │  └─ TableRow[] → TableCell[]               ← pinned/align/省略/data-state
│  └─ TableFooter?                              ← footer prop，可 sticky
└─ Pagination?                                  ← UI Pagination，值来自 TanStack pagination
```

UI 外壳只是为了承载工具栏与分页；它不复制任何 Primitive 部件的 DOM，也不承接表格状态。没有 toolbar / pagination 时外壳仍然存在，保证 `classNames.root` 的落点稳定。RTL 由 `dir` 透传与 Primitive 的逻辑方向类处理，外壳只用 `gap-space-*`，不写 `left/right`。

## 4. 公开 API 设计（React）

### 4.1 入口与导出

- 文件：`packages/@fex-design/components/react/src/ui/table/`，公开入口 `index.tsx`，`package.json` 增加 `"./ui/table": "./src/ui/table/index.tsx"`（放在 `./ui/*` 分组内）。
- 具名导出：`Table`、`TableColumnsPanel`、`TableProps`、`TableColumnsPanelProps`、`TableClassNames`、`TableStyles`、`TableSemanticPart`、`TablePaginationOptions`。禁止 `export default` 与 `export *`。
- `TableColumnsPanel` 是**独立导出的组件，不是 `Table` 的 prop**：用户自己决定放在哪里，传入 TanStack `table` 实例即可。它直接重导出 Primitive 的实现（Primitive 已具备全部所需能力，UI 不重写），公开 props 见 §4.5。
- 表头控件从 UI 入口重导出供调用方在列定义里组合：`TableColumnSortButton`、`TableColumnFilterPanel`、`TableColumnFilterTrigger`、`TableColumnContextMenu`、`TableColumnResizeHandle`。这些是**调用方组合用的控件**，不是 UI 自动注入的开关；UI 示例因此可以只从 UI 入口导入。列固定不设表头按钮，走 `columnPinning` 配置或列菜单 `pin` 策略。
- 从 Primitive 入口**重导出**（与 `ui/tree` 同款门面，仅限 Primitive 自有符号）：`createSelectionColumn`、`createExpandColumn`、`createRowNumberColumn`、`useTableColumnDnd`、`useTableRowDnd`、`getTableColumnPinStyles`、`getTableOrderedLeafColumns` 等公开 helper，以及 `TableColumnAlign`、`SelectionColumnOptions`、`ExpandColumnOptions`、`RowNumberColumnOptions` 等 Primitive 自有类型。
- **TanStack 符号不走门面**：`useTable`、`tableFeatures` 和 `ColumnDef`、`Cell`、`Row`、`Header`、`TableFeatures`、`RowData` 等类型，UI 实现与 UI 示例都从 `@tanstack/react-table` 直接导入（该包已是 `components/react` 的直接依赖，版本 9.3.1）。UI 入口不重导出这些符号，避免给 TanStack 造第二套导出面。
- **不导出** `TableRoot` / `TableHeader` / `TableBody` / `TableRow` / `TableHead` / `TableCell` / `TableFooter` / `TableCaption`。需要手工组合时走 `@fex-design/react/primitive/table`。

### 4.2 Props 总览

类型由两部分构成，不逐项重声明 TanStack 字段：

```ts
interface TableProps<TFeatures extends TableFeatures, TData extends RowData>
  extends
    Omit<ComponentProps<'div'>, 'children'>,
    TableOptions<TFeatures, TData> /* 去掉与 UI 重名/覆写的字段 */ {
  // 数据与身份
  data: readonly TData[]
  columns: readonly ColumnDef<TFeatures, TData>[]
  // 行身份直接用 TanStack 的 getRowId（经 TableOptions 透传），不另造 rowKey
  // 外部实例：与 TableColumnsPanel 共享时传入，传了就不再用 data/columns 自建
  table?: ReactTable<TFeatures, TData>

  // 默认组合开关
  selectable?: boolean | SelectionColumnOptions
  expandable?: boolean | ExpandColumnOptions
  rowNumber?: boolean | RowNumberColumnOptions
  pagination?: boolean | TablePaginationOptions
  toolbar?: ReactNode
  caption?: ReactNode
  footer?: ReactNode
  footerSticky?: boolean
  empty?: ReactNode | false
  virtual?: boolean | { height?: number; estimateSize?: number; overscan?: number }

  // 外观（透传 TableRoot）
  loading?: boolean | TableLoadingProps
  scroll?: TableScrollOptions
  border?: boolean
  striped?: boolean
  density?: 'sm' | 'md' | 'lg'
  sticky?: boolean | TableStickyOptions
  hoverable?: boolean
  onScrollChange?: (position: { top: number; left: number }) => void
  scrollRef?: Ref<HTMLDivElement | null>

  // 部件级覆盖
  getRowProps?: (row: Row<TFeatures, TData>) => HTMLAttributes<HTMLElement> | undefined
  getCellProps?: (
    cell: Cell<TFeatures, TData>,
  ) => TdHTMLAttributes<HTMLTableCellElement> | undefined
  getHeaderProps?: (header: Header<TFeatures, TData>) => HTMLAttributes<HTMLElement> | undefined

  // 结构化样式
  classNames?: TableClassNames
  styles?: TableStyles
  ref?: Ref<HTMLDivElement>
}
```

默认值与语义：

| 参数                               | 默认值                     | 说明                                                                                                                                                                                       |
| ---------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `selectable` / `expandable`        | `false`                    | 不隐式插列；`true` 用 Primitive 列工厂默认配置，对象形式透传工厂 options。三者都开时顺序为 expand → selection → rowNumber                                                                  |
| `rowNumber`                        | `false`                    | 序号列，插在 selection 之后。`true` 用 Primitive 工厂默认配置（表头「序号」、当页计数、居中）；对象形式把 `RowNumberColumnOptions` 原样透传，例如 `header` 改标题、`scope: 'all'` 跨页连续 |
| `pagination`                       | `false`                    | `true` 用默认分页布局；对象形式透传 UI `Pagination` 的展示 props 与 `total`                                                                                                                |
| `empty`                            | 默认空态节点               | `false` 关闭空态行（退回 Primitive 行为：无行就不插行）                                                                                                                                    |
| `border` / `striped` / `hoverable` | `false` / `false` / `true` | 与 Primitive 默认值一致                                                                                                                                                                    |
| `density`                          | 不写变量                   | 与 Primitive 一致，`md` 等于默认值                                                                                                                                                         |
| `virtual`                          | `false`                    | 高度优先取 `scroll.y`，没有则要求显式传 `height`                                                                                                                                           |

### 4.3 事件、受控与 ref

- 所有 TanStack `onXxxChange` 原样透传，`Updater` 不解析、不二次包装。UI 不引入 `onRowClick` 等语义事件：原生事件用 `getRowProps` / `getCellProps` 挂载。
- `pagination.onChange` 由 UI 内部消费：把 `(page, pageSize)` 写回 `table.setPagination`，并调用调用方在 `pagination` 对象里给的 `onChange`（如果有）。**UI 不持有页码 state**。
- 服务端模式下 `pagination.total` 必须由调用方提供；客户端模式缺省取当前过滤后的行数。
- `ref` 指向 UI 外壳 `div`；滚动视口仍由 `scrollRef` 暴露，与 Primitive 语义一致，页面级 `sticky` 下同样为 `null`。

### 4.4 结构化样式

`classNames` / `styles` 使用同一组语义键（`Partial<Record<TableSemanticPart, ...>>`），键必须对应真实 DOM 或 Primitive 部件：

`root`（UI 外壳）、`toolbar`、`container`（`TableRoot` 容器）、`table`（`<table>`）、`caption`、`header`、`headerRow`、`head`、`body`、`row`、`cell`、`footer`、`loading`、`empty`、`pagination`、`resizeHandle`。

- 合并顺序：Primitive 基础类 → UI 布局类 → `classNames[part]` → 用户 `getRowProps` / `getCellProps` / `getHeaderProps`（部件级覆盖最后写入）。
- UI 外壳的样式入口只有 `classNames.root` / `styles.root`，不单独暴露 `className` / `style`；表格本体用 `classNames.table` / `styles.table`；CSS 变量用 `classNames.container` / `styles.container`（落点对应 Primitive 的容器层）。
- 不新增 `--table-ui-*`；变量表沿用 `primitive/table/table.md`「CSS 变量」章节。工具栏/分页区用 spacing token，不自建密度变量。

### 4.5 `TableColumnsPanel`（独立导出组件）

列面板**不是 `Table` 的 prop**，而是 UI 入口独立导出的组件，由用户决定放在哪里（表格上方、工具栏内、任意容器）。它直接重导出 Primitive 实现——Primitive 已具备全部所需能力，UI 不重写、不包第二套 state。

```tsx
import { useTable, tableFeatures, columnVisibilityFeature } from '@tanstack/react-table'
import { Table, TableColumnsPanel } from '@fex-design/react/ui/table'

const table = useTable({ features, data, columns })
<div className="space-y-2">
  <TableColumnsPanel table={table} trigger={(props) => <MyButton {...props} />} showCheckbox />
  <Table table={table} />
</div>
```

公开 props（`TableColumnsPanelProps`，对齐 Primitive，UI 原样透传）：

| props                                                                                               | 默认           | 说明                                                                                                                                            |
| --------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `table`                                                                                             | 必填           | TanStack table 实例，从 `@tanstack/react-table` 的 `useTable` 拿                                                                                |
| `trigger`                                                                                           | `'Columns'`    | 触发元素。`ReactNode` 作为默认 Button 的内容；函数形态 `(props) => ReactNode` 拿到 popover 的 `ref` / `data-state` / 事件，**完全接管触发元素** |
| `title` / `searchPlaceholder` / `className`                                                         | Primitive 同款 | 面板标题、搜索占位、触发按钮类名                                                                                                                |
| `showCheckbox`                                                                                      | `true`         | **visible 配置**：每行的显隐勾选框；`false` 关闭显隐能力                                                                                        |
| `enableReorder`                                                                                     | `true`         | **order 配置**：面板内拖拽排序；`false` 关闭后把手与 Reset order 都不渲染                                                                       |
| `showHandle`                                                                                        | `true`         | 拖拽把手；关掉后整行仍可拖拽                                                                                                                    |
| `canDrop` / `onChange` / `onDragStart` / `onDragMove` / `onDragOver` / `onDragEnd` / `onDragCancel` | —              | 拖拽约束与回调，原样透传；`onChange` 收到新的 `columnOrder`                                                                                     |

order / visible 功能可配置，三种组合直接对应 Primitive 既有示例：

- order + visible（默认）：不传开关。
- 只 visible：`enableReorder={false}` `showHandle={false}`（对齐 `visibility` 示例）。
- 只 order：`showCheckbox={false}`（对齐 `ordering` 示例）。

`table` 实例怎么拿到：`Table` 增加可选 `table` prop（外部 TanStack 实例）。需要 `TableColumnsPanel` 与 `Table` 共享实例时，调用方自己 `useTable`，把同一实例分别传给两者；不传 `table` 时 `Table` 仍按 `data`/`columns` 自建，最短写法不变。这是实例透传，不是第二套 state。

**前置依赖（UI 不自造 DOM）**：Primitive 的 `TableColumnsPanelProps.trigger` 当前是 `ReactNode`、写死放进默认 `<Button>`，无法替换整个触发元素。要实现上表的函数形态，需先在 Primitive 把 `trigger` 扩展为 `ReactNode | ((props: PopoverTriggerRenderProps) => ReactNode)` 并把 render props 透给 `PopoverTrigger`（小改动、不改交互行为）；在补上之前，UI 的 `trigger` 只支持 `ReactNode`。

## 5. 示例规划（场景矩阵）

UI 示例从 Primitive 同名示例复制后改写：辅助 DOM、文案、数据、状态、事件反馈、CSS 变量全部一致，只把「手动组合部件 + TanStack 渲染」换成「一个 `<Table>`」。数据沿用 Primitive 示例 `examples/_table-example-utils` 的 `people` / `TablePerson` 同构 fixture（在 UI 示例目录内放对应 helper），不在 UI 示例里另造数据。

**最终修订（覆盖原 17 场景计划）**：UI 示例集合与 Primitive 同名示例一一对应，唯一 UI 独有示例是 `semantic-styles`。已删除 `columns-panel` / `editing` / `states` / `direction` 四个 UI-only 示例：列面板由 `TableColumnsPanel` 的 props 文档覆盖，单元格编辑与展示状态已有 Primitive 同名 `cell-editing` / `presentation`，方向不是 Table 的独立场景。`appearance` 只保留对齐与 hover，`border-striped` / `density` 各用独立同名示例，不再把三个场景塞进一个示例。

最终清单 = Primitive 的全部示例 id + `semantic-styles`；顺序沿用 `docs/shared/src/table-manifest.ts`，`basic` 在前，`css-variables` / `semantic-styles` 收尾。示例数据全部集中在 `_table-data-*.ts`，渲染文件只保留渲染逻辑。

## 6. 文档与工程产物清单

1. 实现：`react/src/ui/table/index.tsx`（公开入口）、`table.tsx`（组件 + props 映射）、`table-render.tsx`（默认渲染管线）、`table-types.ts`（类型）。单文件有效行数不超过 300 行；超出按职责再拆。
2. 导出：`react/package.json` 的 `exports` 增加 `./ui/table`，位置在 `./ui/*` 分组内，与其他 UI 条目保持同类分组。
3. 组件文档：`react/src/ui/table/table.md`（英文）与 `table.zh-CN.md`（中文），覆盖相同公开面，格式对齐 `ui/pagination/pagination.md`（用途 → 导入 → Props → 事件/受控 → 内容与原生属性 → 结构化样式 → CSS 变量 → 示例清单）。**只写公开 API**，不写组合实现、Primitive 部件名、core 类型依赖或设计理由。
4. 站点：`docs/api/ui/table.json`（按 `pagination.json` schema：props / events / frameworks / demos / cssVariables）、`docs/content/components/table.mdx` 增加 UI 的 `ApiSection`、`docs/shared/src/table-manifest.ts` 填 `ui` 段。
5. 示例：`react/src/ui/table/examples/<id>.tsx` 共 17 个；生成物不手改，接预览注册与源码预览管线。
6. 不做：改 Primitive 行为、改 `docs/api/primitive/table.json`、改已有示例私有 helper 的渲染算法（只移动到 UI 实现并保持等价）。

## 7. 已确认决策与遗留事项

### 7.1 人工已确认的决策

| #   | 议题                                                          | 决策                                                                                                                                                                                                                                                                                            | 落地状态                                                                                                        |
| --- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | Primitive 的 `TableRoot as Table` 别名与 UI 裸名 `Table` 冲突 | **必须改**：移除 React Primitive 入口的 `TableRoot as Table`，符合 Primitive 设计文档 §2.1                                                                                                                                                                                                      | 已完成：删除 `react/src/primitive/table/index.ts` 的别名，并把 `apps/react-app` 的 Table 页引用改为 `TableRoot` |
| 2   | TanStack 的 `useTable` / `tableFeatures` / 类型从哪导出       | **从 `@tanstack/react-table` 直接导入**；UI 也直接依赖 TanStack，不在 Primitive 做重导出门面                                                                                                                                                                                                    | 已写入 §2 / §3.1 / §4.1；`@tanstack/react-table@9.3.1` 已是 `components/react` 直接依赖                         |
| 3   | `headerControls` 全局开关                                     | **去掉**：与 Primitive 冲突——Primitive 的表头控件是调用方在 `ColumnDef.header` 里按列组合的（排序控件带自定义 `icon`，筛选面板带自定义渲染），全局开关表达不了这些，还会给 UI 加上「扫描能力自动注入控件」的新逻辑。改为从 UI 入口重导出表头控件，调用方在列定义里组合 | 已写入 §3.1 / §3.2 / §4.1 / §5；props 与默认值表已删除该项                                                      |
| 4   | 服务端模式下 `pagination.total`                               | 本来就是必填，不是新增约定：服务端分页无法从本地行数推断总数，调用方必须传                                                                                                                                                                                                                      | 已在 §4.3 固定                                                                                                  |
| 5   | 五框架节奏                                                    | **先做 React**，其他四框架后续按同一公开契约跟进                                                                                                                                                                                                                                                | 本稿只设计 React（§1）                                                                                          |
| 6   | 插列顺序                                                      | **expand 在 selection 之前、rowNumber 在 selection 之后**：最终顺序 expand → selection → rowNumber → 业务列                                                                                                                                                                                     | 已写入 §3.1 / §3.2 / §4.2                                                                                       |
| 7   | `columnsPanel` 形态                                           | **独立导出 `TableColumnsPanel` 组件，不是 `Table` 的 prop**；放置位置由用户决定；`Table` 加可选 `table` prop 供共享实例                                                                                                                                                                         | 已写入 §3.2 / §3.3 / §4.1 / §4.2 / §4.5 / §5                                                                    |
| 8   | 列面板的触发与功能                                            | **支持自定义触发元素渲染**（`trigger` 函数形态），**order / visible 可配置**（`enableReorder` / `showCheckbox` 等）                                                                                                                                                                             | 已写入 §4.5；trigger 函数形态有 Primitive 前置依赖                                                              |
| 9   | 序号列                                                        | **新增 `rowNumber` prop，放在 selection 之后**；表头 title 可配置、**默认「序号」**；复用 Primitive 已有的 `createRowNumberColumn`（无需补 Primitive）                                                                                                                                          | 已写入 §3.1 / §3.2 / §4.1 / §4.2 / §5，新增 `row-number` 示例                                                   |

### 7.2 顺带按同一原则定下的事项

- `rowKey` 从 UI props 移除：TanStack 已有 `getRowId`，经 `TableOptions` 原样透传即可；不在 UI 造便捷 prop，也不要求 Primitive 补 §3.2 的转换（那是 Primitive 自己的历史议题，不阻塞 UI）。
- Primitive 设计文档 §2.2 曾建议「组件族导出 TanStack 符号」，本设计按人工决策**不采用**，保留 Primitive 入口现状，不为 UI 改 Primitive 导出面。

### 7.3 遗留事项（不阻塞本轮 React UI）

1. Solid 的 `primitive/table/index.ts` 仍导出 `TableRoot as Table`。用户要求先 React，本轮不动；等 Solid UI 阶段按同样方式移除。
2. `primitive/table/table.md` 是中文单文件，与 `docs-pipeline.md` 的双语要求不一致。UI 文档按规范出双语；Primitive 的历史差异单独修复，不在本设计里顺手改。
3. **自定义触发元素的前置（§4.5）**：`TableColumnsPanelProps.trigger` 需在 Primitive 从 `ReactNode` 扩展为 `ReactNode | ((props: PopoverTriggerRenderProps) => ReactNode)` 并把 render props 透给 `PopoverTrigger`。这是本轮唯一要动 Primitive 的小改动（纯类型/渲染扩展，不改交互行为），UI 不自造 DOM；若暂不做，UI 的 `trigger` 先只支持 `ReactNode`。

## 8. 自检门禁（实现完成后逐条核对）

- [ ] UI 公开组件只有 `Table` 与独立导出的 `TableColumnsPanel`（后者不是 `Table` 的 prop）；不导出表格结构部件，不泄露 core 类型；具名导出，无 `export default` / `export *`。
- [ ] 公开符号无 `FexXxx` / `fex-xxx` / `fexXxx`；单文件 ≤ 300 有效行。
- [ ] UI 示例只从 `@fex-design/react/ui/table` 导入，不直接 import Primitive；UI 实现只从 Primitive **公开入口**导入部件。
- [ ] TanStack 的类型与 `useTable` / `tableFeatures` 只从 `@tanstack/react-table` 导入；UI 入口不重导出 TanStack 符号，Primitive 入口不再有 `TableRoot as Table`。
- [ ] 所有交互状态仍在 TanStack；UI 无第二套 state store、无 `useState` 包装受控值。
- [ ] 插列顺序为 expand → selection → rowNumber → 业务列；序号列表头默认「序号」且可配置，rowNumber 配置透传 `createRowNumberColumn`；无第二套序号逻辑。
- [ ] `TableColumnsPanel` 的位置由用户决定，order/visible 由 `enableReorder` / `showCheckbox` 等配置；自定义 trigger 走 render props，不在 UI 造等价 DOM。
- [ ] 默认渲染管线的 DOM、`data-slot`、pinned/align/省略/空态/加载行为与 Primitive 示例一致；UI 示例与对应 Primitive 示例的文案、数据、布局、事件反馈一致。
- [ ] `classNames` / `styles` 的键都有真实 DOM/部件承接；无扁平 `headerClassName` 之类 props；无新增 CSS 变量。
- [ ] LTR/RTL 均验证；`dir` 透传；方向用 `start/end` 与逻辑类。
- [ ] 双语组件文档、API JSON、MDX、manifest、exports、示例注册同步；文档不含实现细节与 Primitive 导入指引。
