# Table Primitive 设计文档

## 1. 设计原则

`Table` 基于 TanStack Table 封装。Primitive 只做三件事：

1. 提供跨框架一致的表格原子部件。
2. 将 TanStack Table 的原生 table、feature、state、row model 和事件能力连接到各框架的响应模型。
3. 提供确实需要产品约束的交互部件和行为适配，例如表头右键菜单、列筛选入口、列管理面板和受约束的 DnD。

Primitive 不重新命名 TanStack 的状态，不重新定义 TanStack 的 feature，不创建第二份状态，不把 TanStack 实例包成另一套业务状态 API。TanStack 的接口名称、state 结构、feature 配置、`onXxxChange` 和 `Updater` 语义直接保留。

`TableRoot`、`TableHeader`、`TableBody`、`TableRow`、`TableHead`、`TableFooter`、`TableCell` 是原子组件。它们不负责 UI 组合策略。`Table` 是基于 TanStack 的高阶 Primitive，负责渲染数据表格和连接已启用的 TanStack features。

本文件只设计 Primitive。UI 层的默认 toolbar、默认分页布局、默认 selection 列位置和默认主题组合不在本文件中决定。

## 2. 公共命名和入口

### 2.1 原子 Primitive

从 `@fex-design/<framework>/primitive/table` 具名导出：

- `TableRoot`
- `TableHeader`
- `TableBody`
- `TableRow`
- `TableHead`
- `TableFooter`
- `TableCell`
- `TableCaption`
- `TableViewport`

这些部件只对应语义 DOM 和基础样式。Primitive 入口不导出 `TableRoot as Table`。

### 2.2 数据表格 Primitive

同一个组件族公开 `Table` 以及与 TanStack 连接所需的逻辑入口。具体导出名保持 TanStack 原名或仓库已有 TanStack 类型名，不再增加 `DataTable` 前缀：

- `Table`
- `createTableController` 或当前框架等价的 TanStack controller adapter
- TanStack 需要公开给调用方的类型具名导出
- `createSelectionColumn`
- `createExpandColumn`
- `createColumnsPanel`
- `createColumnFilter`
- `createColumnDndController`
- `createRowDndController`

这些方法是对 TanStack 实例和列定义的连接器，不是新的状态容器。它们不能隐藏或复制 TanStack 的 state。

## 3. Table 输入

### 3.1 直接使用 TanStack Table options

`Table` 接收当前框架 TanStack Table adapter 支持的原生 `TableOptions`，包括：

- `data`
- `columns`
- `state`
- `initialState`
- `onStateChange`
- 各 feature 的 `onXxxChange`
- `getCoreRowModel`
- 各 feature 的 row model
- 各 feature 的 `enableXxx`
- 各 feature 的 `manualXxx`
- 各 feature 的 TanStack 原生配置

Table 不复制这些字段，也不把它们改名为 `tableState`、`sortingValue`、`paginationValue` 或 `initialSorting`。

### 3.2 `rowKey`

Table 在 TanStack `getRowId` 之外提供一个面向组件使用的 `rowKey`，因为调用方大多数时候只需要指定记录中的 key 字段：

```ts
rowKey?: string | ((record: TData, index: number, parent?: TData) => string)
```

规则如下：

- `rowKey: 'id'` 转换为 TanStack 的 `getRowId(record)`。
- `rowKey: (record, index, parent) => ...` 直接转换为 TanStack `getRowId`。
- 同时传入 `rowKey` 和 `getRowId` 时，明确报配置错误，不静默覆盖。
- `getRowId` 仍然可以直接使用，因为它是 TanStack 原生能力。
- 没有 `rowKey` 或 `getRowId` 时，Table 可以允许 TanStack 默认 ID，但文档明确说明数组下标不适合作为可变数据的长期身份。
- `rowKey` 不保存数据副本，不改变 TanStack 的 row ID 结构。

`rowKey` 是 Table 的便捷输入，不是新的 row state API。

### 3.3 Table 自身新增的少量显示输入

仅保留渲染层确实需要且 TanStack 不负责的输入：

| 输入             | 类型                                        | 说明                                                                                                                      |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `loading`        | `boolean \| LoadingProps`                   | `false` 表示不显示 loading。遮罩只盖 body 区（表头常驻），默认内容是项目 Spinner + label，`content` 可整体替换。          |
| `empty`          | 不提供                                      | 空态不进容器：列数（以及 selection / expand 是否占位）只有调用方知道，无行时由调用方在 body 渲染一行 `colSpan` 到所有列。 |
| `classNames`     | Table 部件 class 映射                       | 只扩展稳定 DOM 区域。                                                                                                     |
| `styles`         | Table 部件 style 映射                       | 只扩展稳定 DOM 区域。                                                                                                     |
| `size`           | 仓库统一尺寸类型                            | 传递给原子部件。                                                                                                          |
| `density`        | `'sm' \| 'md' \| 'lg'`                      | 只影响基础布局（行高、内边距三个变量），不影响 TanStack state；token 表在 core。                                          |
| `sticky`         | `boolean \| { offsetHeader, offsetScroll }` | 页面级吸顶，切换到"不自建滚动视口"的另一条渲染路线，与 `scroll.y` 互斥（见 §12.3）。                                      |
| `hoverable`      | `boolean`                                   | 只写 `--table-row-hover-background`，不删行上的 hover class，避免改选中/展开态的优先级关系。                              |
| `onScrollChange` | `({ top, left }) => void`                   | 滚动位置回调，数据来自真正滚动的那层视口。                                                                                |
| `scrollRef`      | `Ref<HTMLDivElement>`                       | 内部滚动视口的 ref，调用方在组件树外也能原生 `scrollTo`。                                                                 |

`loading` 和 `loadingContent` 合并为一个配置。`loading` 可以是布尔值，也可以是配置对象，例如：

```ts
loading={{
  spinning: true,
  label: 'Loading users',
  content: () => <Spinner />,
}}
```

框架使用各自原生的内容表达。loading 由 Table 映射到 `aria-busy` 和加载区域。请求状态由调用方控制。

## 4. 原子组件职责

### 4.1 `TableRoot`

- 提供表格上下文和根部件 class/style。
- 负责滚动容器、方向属性和尺寸 CSS 变量。
- 不保存 TanStack state。
- 不创建 feature。

### 4.2 `TableHeader`、`TableBody`、`TableFooter`

- 映射到 `thead`、`tbody`、`tfoot`。
- 转发原生属性、事件、class 和 style。
- 不负责排序、筛选、选择或拖拽。

### 4.3 `TableRow`、`TableHead`、`TableCell`

- 映射到 `tr`、`th`、`td`。
- 支持 `data-state`、`aria-*`、原生事件和样式扩展。
- 不保存选中、展开、固定或拖拽状态。

### 4.4 `TableViewport`

- 提供横向和纵向滚动边界。
- 可被 Table controller 用作 virtualizer 的 scroll element。
- 不创建虚拟化状态。

## 5. TanStack feature 使用规则

### 5.1 不重复封装

Table 直接使用 TanStack 的 feature 和类型。以下能力不定义 Fex 自己的替代配置：

- row selection
- column ordering
- sorting
- filtering
- pagination
- expanding
- grouping
- column visibility
- column sizing
- column pinning
- row pinning
- column faceting
- global faceting
- row models
- virtualization adapter

调用方按 TanStack 的方式传入 feature、options、state、`initialState` 和 `onXxxChange`。Primitive 只负责将 TanStack 输出渲染成统一 DOM，并提供交互入口调用 TanStack 原生方法。

### 5.2 按需引入

feature 采用 TanStack 当前的 feature 机制按需注册。Table 默认只注册基础 core row model，其他 feature 由调用方按需导入并传入。Primitive 不默认启用所有 feature，也不创建一个更宽的 `features` 包装对象。

如果仓库需要提供快捷组合，快捷组合只能是 TanStack feature 的显式数组或配置函数，并且返回值保持 TanStack 可识别的类型。不得隐藏 feature 的开启和关闭行为。

### 5.3 受控和非受控

受控、非受控、状态更新和 `Updater` 完全遵循 TanStack Table 原生语义：

- `state` 由调用方控制。
- `initialState` 只用于 TanStack 初始化。
- `onXxxChange` 直接接收 TanStack 的 updater。
- Table 不另建 `defaultXxx`、`value`、`previousValue`、`reason` 或 `snapshot` API。
- data、columns 或 options 同步不伪造 feature change 事件。
- 请求、URL 同步和业务副作用由调用方在 TanStack 回调内处理。

## 6. 数据渲染

Table 使用 TanStack table instance 渲染：

- `getHeaderGroups()` 渲染表头组、placeholder 和 `colSpan`。
- `getRowModel()` 渲染当前 row model。
- `row.getVisibleCells()` 渲染可见单元格。
- `flexRender` 使用各框架对应的 TanStack render adapter。
- `columnDef.header`、`columnDef.cell`、`columnDef.footer` 仍使用 TanStack `ColumnDef` 的原生字段。
- Table 不创造 `TableColumnDef`、`TableSnapshot` 或新的 cell context 类型。
- 需要扩展样式、筛选图标或 DnD 元数据时，使用 TanStack `columnDef.meta`。

允许增加的 meta 只用于渲染和交互连接，例如：

```ts
meta: {
  align: 'start' | 'center' | 'end',
  filterIcon: Component,
  filterOptions: FilterOptions,
  dnd: { group?: string; pinned?: boolean },
}
```

这些字段属于仓库约定的 `ColumnMeta` 扩展，不改变 TanStack `ColumnDef` 的其他字段，也不替代 `id`、`accessorKey`、`header`、`cell` 等 TanStack 原名。

## 7. Selection 列

Primitive 提供 selection 列工厂，目的是让用户快速接入 TanStack row selection，而不是固定 UI 位置或隐式插入列。

```ts
const selectionColumn = createSelectionColumn({
  table,
  header?: HeaderRenderer,
  cell?: CellRenderer,
  width?: number,
})
```

设计规则：

- 工厂返回标准 TanStack `ColumnDef`。
- 工厂不决定列在第一列、最后一列或固定区域。
- 用户把返回列放入自己的 `columns` 数组，位置完全由用户决定。
- 工厂内部使用 TanStack 的 `getIsAllRowsSelected`、`getIsSomeRowsSelected`、`getToggleAllRowsSelectedHandler`、`row.getIsSelected` 和对应 row selection API。
- Checkbox 的 indeterminate、disabled、label 和事件绑定由 selection column renderer 处理。
- selection 状态由 TanStack row selection feature 保存和回调。
- 用户可以替换 header、cell、checkbox、label 和 class，但不需要重新连接 TanStack row selection。
- 逐行差异走 `getRowProps(row)`（`disabled` / `label` / `title`）：工厂只决定 props，禁选样式和 `aria-disabled` 由 Checkbox / Radio 自己渲染，不改 TanStack 的选择状态。
- `hideSelectAll` 只是不渲染表头全选控件，不做"全选但跳过禁选行"的语义发明。
- 跨页保留选中项不进工厂：工厂不持有数据，调用方用受控 `rowSelection` + id 集合自己保留。
- Primitive 不决定 selection 是否默认开启。是否加入 selection 列由调用方决定。UI 层以后可以提供默认组合。

## 8. Expand 列

Primitive 提供 `createExpandColumn`，同样返回标准 TanStack `ColumnDef`：

- 用户决定是否加入 columns。
- 用户决定列位置和是否 pinned。
- 工厂使用 TanStack `row.getCanExpand`、`row.getIsExpanded`、`row.getToggleExpandedHandler`。
- 展开内容通过 Table 的 row rendering 组合或调用方的 `getSubRows`、`renderSubComponent` 方式接入。
- Primitive 不维护展开副本，不定义新的 `expandedValue`。

树形数据不是第三套 row model：`children` 字段 + `getSubRows` 交给 TanStack，展开态仍是 `expanded` state，缩进仍由 `getTableRowIndentStyle` 表达。core 只提供三个读取/生成 helper（`getTableSubRows`、`getTableExpandedRowIds`、`getTableTreeDepth`），"点整行展开""哪些列缩进""展开图标放哪一列"全部留给调用方，因此不存在 `expandable.childrenColumnName` / `expandIcon` 这类配置面。

## 9. 表头右键菜单

表头右键菜单是 Primitive 的可组合交互部件。它只调用当前 TanStack `table`、`header` 和 `column` 的原生方法，不创建菜单专属状态。菜单样式和定位复用项目已有 ContextMenu 组件。

### 9.1 触发和定位

- 每个非 placeholder 表头支持 `contextmenu`。
- 右键目标绑定到当前 header/column 实例。
- 触发时阻止浏览器默认菜单。
- 菜单定位到指针位置，并跟随 viewport 边界调整。
- Escape、外部点击、选择菜单项后的关闭行为复用项目 ContextMenu。
- 不支持当前列的菜单项不展示或置为 disabled，不能通过 disabled 菜单项绕过 column capability。

### 9.2 菜单结构

菜单按照图示提供以下项目：

1. `Sort Ascending`
2. `Sort Descending`
3. `Pin Column` 子菜单
   - `Pin Left`
   - `Pin Right`
   - `Unpin`
4. `Autosize This Column`
5. `Autosize All Columns`
6. `Move Left`
7. `Move Right`
8. `Choose Columns` 子菜单或面板入口
9. `Reset Columns`

菜单项的显示和禁用状态来自当前 TanStack column/table 能力：

- Sort 使用 `column.toggleSorting`、`column.clearSorting` 和 sorting feature。
- Pin 使用 `column.pin`、`column.getIsPinned` 和 column pinning feature。
- Move 使用当前 column order 和 column move 约束。
- Choose Columns 使用 column visibility。
- Reset Columns 恢复调用方提供的初始 column order、visibility、pinning、sizing 配置。
- Autosize 使用 Table 的测量适配器，成功后通过 TanStack column sizing API 写入尺寸。

右键菜单不增加 `sortingValue`、`pinnedValue`、`visibleValue` 或 `columnMenuState`。每个操作仍然由 TanStack 的原生 updater 和调用方原有回调接收。

### 9.3 Choose Columns 子菜单

`Choose Columns` 展开嵌套菜单或面板。每一个可管理的 leaf column 前显示 Checkbox：

- 勾选表示当前 column visible。
- 取消勾选调用 `column.toggleVisibility(false)`。
- 重新勾选调用 `column.toggleVisibility(true)`。
- 不可隐藏列显示 disabled Checkbox。
- 分组列显示嵌套结构，组级 Checkbox 支持 checked、unchecked 和 indeterminate。
- 子菜单中的列表顺序使用当前 TanStack column order。
- 该入口只管理 visibility。拖拽排序由独立 Columns 面板负责。

## 10. 列筛选入口

### 10.1 筛选 icon

表头根据 `column.getCanFilter()` 和 column meta 决定是否显示筛选 icon：

- filter feature 未注册或当前列不允许 filter 时不显示。
- icon 点击打开当前列的筛选浮层。
- 当前列存在 active filter 时，icon 高亮。
- 清除 filter 后，icon 恢复普通状态。
- active 判断直接使用 `column.getFilterValue()`，不保存第二份 active state。
- icon 的 label、tooltip、位置、class 和 renderer 可以通过 `columnDef.meta` 配置。
- icon 和表头排序、右键菜单互不覆盖点击目标，分别有清晰的 accessible name。

### 10.2 筛选 Popover

`TableColumnFilterPanel` 自身组合 Popover，打开后根据 `columnDef.meta.filter.type` 渲染对应内容。Primitive 只处理表头常用的四种类型：

- `input` 使用 Input Primitive，输入变化直接调用 `column.setFilterValue`。
- `radio-select` 使用 Listbox 单选，选项只显示文本和选中 Check icon。
- `checkbox-select` 使用 Listbox 多选，选项只显示文本和选中 Check icon。
- `custom` 调用 `dropdown`，由自定义内容通过 Primitive 提供的 `onChange` 写回 filter value。

`options` 只用于两种 select。取消所有 checkbox 选项时写入 `undefined`。`defaultValue` 只在 TanStack 当前 filter value 未设置时用于初始展示。Popover 的开关和筛选值都不创建第二份业务状态。

### 10.3 meta 中的筛选定义

筛选定义放在 `columnDef.meta.filter`，不添加 Table 级 filter registry：

```ts
meta: {
  filter: {
    type: 'radio-select' | 'checkbox-select' | 'input' | 'custom',
    queryKey: 'status',
    defaultValue: undefined,
    options: [{ value: 'open', label: 'Open' }],
    dropdown: ({ onChange }) => <CustomFilter onChange={onChange} />,
  },
}
```

`dropdown` 会收到 `column`、当前 `value`、`onChange` 和完整 `meta`。自定义内容通过 `onChange` 交给 Primitive 更新 TanStack filter，不创建独立 filter state。

## 11. Columns 管理组件

Primitive 提供独立的 `ColumnsPanel`，用于管理 column visibility 和 order。它不自动渲染到 Table，也不决定页面 toolbar 布局。

### 11.1 功能

- 列出所有可管理 leaf columns。
- 使用 Checkbox 切换 `columnVisibility`。
- 支持搜索列名。
- 支持组级 checked、unchecked 和 indeterminate。
- 支持拖拽排序。
- 支持显示全部列。
- 支持恢复调用方提供的初始 columns 配置。
- 可选显示 pinned 状态和当前顺序。

### 11.2 Columns 面板 DnD 约束

Columns 面板的拖拽直接更新 TanStack column order，但由 Primitive controller 做边界校验：

- pinned-left 只能在 pinned-left 内交换。
- center 只能在 center 内交换。
- pinned-right 只能在 pinned-right 内交换。
- pinned-left、center、pinned-right 之间不能通过一次拖拽直接跨组交换。
- 用户先 unpin 后，列才可以进入 center。
- 隐藏列不参与可见拖拽列表，但仍保留在 TanStack column order。
- 特殊列是否可拖拽由 column meta 决定。
- 组列拖拽移动整个 group，组内 leaf column 只能在所属 group 内交换。
- 涉及 pinned 的组整体遵守 pinned 区域约束。
- 组内 leaf column 不能越过组边界或 pinned 边界。
- drop 前返回 `allowed`、`reason` 和目标位置。失败时不更新 column order，也不触发 `onColumnOrderChange`。

Columns 面板不创建 order state。提交成功后使用 TanStack `setColumnOrder` 或对应 updater，由调用方原有 `onColumnOrderChange` 接收变化。

## 12. 表头分割、Resize 和滚动布局

### 12.1 表头分割线

表头每个可调整列之间显示独立的分割线：

- 分割线位于相邻 header cell 的边界。
- 默认是窄的、低对比度的 vertical divider。
- 分割线和排序、筛选、右键菜单按钮保持独立点击区域。
- 鼠标悬停到可 resize 分割线时，显示可调整提示。
- 进入 resize 后，分割线变为 resize handle，并显示 `col-resize` 视觉状态。

### 12.2 Resize 交互

- resize 从 header 边界开始，不从整个 header cell 开始。
- pointer、mouse、touch 事件由 TanStack column sizing handler 接收。
- 开始 resize 后，Table 设置 resizing 状态和全局 cursor，避免拖动过程中 cursor 跳变。
- 拖动持续调用 TanStack sizing updater，具体提交时机遵循 TanStack `columnResizeMode`。
- 双击分割线调用 TanStack `column.resetSize`。
- 右键菜单提供 `Autosize This Column` 和 `Autosize All Columns` 入口，列内容测量由调用方回调完成，再通过 TanStack sizing API 提交。
- resize handle 提供 separator role、方向、label 和键盘调整入口。

### 12.3 Sticky Header 和 body 滚动

当表格产生纵向滚动时：

- `TableHeader` 使用 sticky 布局，固定在 viewport 顶部。
- 纵向滚动只发生在 body viewport，不让 header 随 body 内容离开视口。
- header 和 body 共用同一个横向滚动同步源，列宽和横向位置保持一致。
- sticky header 的 z-index、背景和边界阴影由 header 层统一提供。
- pinned column 使用同一 viewport 内的 sticky start/end 布局。
- pinned header cell 和 pinned body cell 使用相同的 column offset 计算。
- pinned 边界阴影只绘制一次，不能在每个 cell 重复绘制。
- RTL 使用 logical inset，不能在框架层硬编码 left/right 分支。

**页面级吸顶（`sticky`）是另一条路线，不和上面共存**：CSS 里 `overflow-x: auto` 的祖先一定会把 `overflow-y` 也算成 `auto`（规范要求两轴可见性一致），表头就只会相对那个容器吸顶，永远贴不到页面顶部。所以 `sticky` 下表格不再渲染 `ScrollbarRoot`，容器改 `overflow-visible`，偏移通过 `--table-sticky-offset` / `--table-sticky-scroll-offset` 传给 `thead` 与吸底表尾；横向溢出交给调用方更外层的滚动容器（它同时也是 sticky 的参照）。`scroll.y`、`onScrollChange`、`scrollRef` 在这个模式下都失效。

### 12.4 Scrollbar

Table 不手写滚动条。需要滚动时使用项目现有 Scrollbar 组件：

- Scrollbar 的 viewport 对应 Table body viewport。
- header sticky 层不进入纵向滚动内容。
- 横向滚动条与 header/body 的横向位置同步。
- Scrollbar 的 thumb、track、尺寸和 reduced-motion 行为复用项目组件。
- Table 只提供滚动容器引用和滚动尺寸，Scrollbar 负责滚动条 DOM 和交互。

## 13. 列宽可变与 table layout 讨论

这一部分先记录技术约束，最终方案在实现前确认。

### 13.1 TanStack 的默认尺寸与浏览器自适应不是一回事

TanStack 的 column sizing feature 默认给列定义一组测量值：`size: 150`、`minSize: 20`、`maxSize: Number.MAX_SAFE_INTEGER`。这些值存在于 TanStack 的 column sizing state 和 column API 中，通常被解释成像素值。TanStack 本身是 headless utility，不会自动把这些值变成浏览器 table 的 CSS width，最终如何应用到 table、flex 或 grid 由渲染器决定。[TanStack Column Sizing Guide](https://tanstack.com/table/latest/docs/guide/column-sizing)

所以需要区分两件事：

- TanStack `column.getSize()` 没有设置时可能得到默认的 150。
- 浏览器 `table-layout: auto` 是否根据内容自适应，是 CSS table layout 的行为。

如果 Table 把每个 `column.getSize()` 都写入 `<col>` 或每个 cell 的 `width`，那么列会按 TanStack 尺寸参与布局，多个未设置宽度的列会形成约 `150px × 列数` 的初始总宽度。这不会自动得到 Ant Design 那种基于内容和 viewport 的流体布局。

Ant Design 的官方 Table 默认使用 `auto`，`tableLayout` 只有在固定表头、固定列或 ellipsis 等场景才切换到 `fixed`。它还明确说明 `minWidth` 只在 `tableLayout="auto"` 时生效，并建议在列宽无法对齐时保留至少一列不设置 width，让它承担流体空间。[Ant Design Table](https://ant.design/components/table/?locale=en-US)

因此 Table 需要根据结构能力选择布局模式：

| 场景                                      | `table-layout`      | 列宽来源                               | 说明                                       |
| ----------------------------------------- | ------------------- | -------------------------------------- | ------------------------------------------ |
| 普通表格                                  | `auto`              | 内容、`width`、`minWidth` 和浏览器分配 | 不要求每列写宽度，适合自然自适应。         |
| 普通表格启用 sorting/filtering/pagination | `auto`              | 同上                                   | 这些 feature 本身不要求 fixed。            |
| 允许列 resize                             | `auto` 或显式 track | TanStack sizing state，按渲染器应用    | TanStack sizing 本身不要求 fixed。         |
| pinned columns                            | `auto` 或显式 track | sizing state、实际 offset 和 sticky    | 是否 fixed 由 pinned 的 DOM 布局方案决定。 |
| header 与 body 分离滚动                   | `auto` 或显式 track | header/body 共用 sizing 结果           | 需要共享列宽来源，不等于必须 fixed。       |
| column ellipsis                           | 通常 `fixed`        | `width` 或 sizing state                | 需要稳定的溢出裁剪边界。                   |
| virtualized rows                          | `auto` 或显式 track | 由具体渲染方案决定                     | 虚拟化本身不要求 fixed。                   |

### 13.2 普通自适应布局

在 `auto` 模式下：

- `ColumnDef` 不需要为每列填写 `size`。
- `width` 是可选提示，未设置的列继续参与流体分配。
- `minWidth` 用作最小可用宽度。
- 内容过长时由 `minWidth`、换行、ellipsis 和 overflow 策略共同决定。
- Table 不把 TanStack 默认 size 强行写成每个 `<col>` 的固定 width。
- 如果没有启用 column sizing feature，Table 不读取 `column.getSize()` 作为布局宽度。
- 如果启用了 column sizing feature，但当前仍采用 auto 布局，TanStack 的 size 只作为后续 sizing 的起始值，不写入 DOM width。
- `tableWidth` 不从 `150 × 列数` 推导。

这保证了普通 Table 可以像 Ant Design 一样自适应。用户只需要给确实需要稳定尺寸的列设置 `width` 或 `minWidth`。

### 13.3 可变列宽布局

允许用户拖拽列宽时，Table 使用 TanStack sizing state，并把尺寸应用到表头、单元格或 column track。TanStack 官方语义 table 的 column resizing 示例没有设置 `table-layout: fixed`，而是将 `table.getCenterTotalSize()` 应用到 `<table>`，将 `header.getSize()` 和 `cell.column.getSize()` 应用到 header/cell。官方示例也同时展示了 relative div 和 absolute layout，说明 sizing state 与 CSS layout 是两层独立决策。[TanStack Column Resizing Example](https://tanstack.com/table/latest/docs/framework/react/examples/column-resizing)

- 使用 TanStack column sizing state。
- 可以使用 `<colgroup>`、header/cell width 或等效 column track 写入每个可见 leaf column 的当前 size。
- 是否使用 `table-layout: fixed` 由具体 DOM 布局决定，不由 TanStack sizing feature 强制决定。
- 未显式设置 `size` 的列使用 TanStack `defaultColumn.size` 作为 sizing feature 的初始值。这个 150px 默认值不会被解释成普通 auto 表格的总宽度。
- table 总宽度使用可见 leaf columns 的 size 总和。
- 总宽度小于 viewport 时，table 至少填充 viewport。
- 总宽度大于 viewport 时，body viewport 横向滚动。
- resize、pinning、sticky offset、header/body 对齐读取同一份 sizing state。
- Autosize 测量真实内容后一次性写入 TanStack sizing updater。

### 13.4 可拖拽和不可拖拽的切换

这里有两种可行策略，设计上需要明确采用哪一种。

#### 策略 A：创建时决定布局模式

- 普通 Table 使用 auto，不注册或不启用 column sizing layout。
- 需要 resize、pinned 或分离滚动的 Table 从第一次渲染起确定尺寸应用方案。
- 方案可以是官方示例使用的 semantic table auto layout，也可以是 fixed layout、colgroup 或其他 track layout。
- `enableColumnResizing: false` 只隐藏 resize handle，不改变已经选择的布局方案。
- 运行时不会因为 resize 开关重新选择 CSS table layout。

这种策略实现简单，布局稳定，但一个已经创建为 auto 的 Table 不能无感地临时打开 resize。

#### 策略 B：第一次 resize 时锁定当前实际宽度

- 初始使用 auto，列按内容和 viewport 自适应。
- TanStack sizing feature 可以提前注册，但 `getSize()` 的默认 150 不直接写入 DOM。
- 第一次 pointer down resize 前，读取当前可见 leaf column 的实际 DOM width。
- 将这些实际宽度一次性写入 TanStack column sizing state。
- 在同一批更新中把实际宽度交给 sizing renderer，再开始拖拽当前列。
- 后续 resize、pinning 和 autosize 都使用 sizing state。

这种策略更接近 Ant Design 的初始体验，同时允许之后获得稳定的列宽控制。第一次进入 managed sizing 会发生一次有意的尺寸锁定，必须在同一帧完成测量、state 更新和尺寸应用，不能逐列写入宽度。

当前建议普通 Table 采用策略 A。对于语义 `<table>`，优先参考 TanStack 官方示例，将 `table.getCenterTotalSize()` 作为 table 的 scroll width，将 `header.getSize()` / `cell.column.getSize()` 作为 header/cell 的宽度来源，同时不强制 `table-layout: fixed`。不要让 TanStack 默认 150 直接决定首次 table 总宽度。

### 13.5 纵向滚动和 sticky header

当 header 与 body 分离滚动时，即使用户没有开启 resize，也需要让 header 和 body 共享同一组列宽来源：

- header 和 body 共享同一组 column sizes 或 column tracks。
- `TableHeader` 使用 sticky。
- body viewport 独立滚动。
- 项目 Scrollbar 负责滚动条 DOM。
- header/body 横向滚动同步。

普通无滚动表格仍然可以使用 `auto`。是否使用 fixed 由实际 DOM 布局和对齐要求决定，不由 TanStack sizing feature 单独决定，也不由 sorting、filtering 或 pagination 决定。

### 13.6 当前建议

Primitive 采用两种明确模式：

1. `auto` 模式用于普通自适应表格。无需给每列写宽度，支持 `width` 和 `minWidth` 作为可选提示。
2. `fixed-sizing` 模式用于 resize、pinned columns、分离滚动 header/body、ellipsis 等需要稳定边界的组合。使用 TanStack sizing state、`<colgroup>` 和 table 总宽度。

Table 不在 render 期间根据内容来回切换模式。模式由启用的结构能力决定，resize 开关只控制交互是否可用。

## 14. Row DnD 详细规则

Row DnD 比 column DnD 多一层数据变更问题。Primitive 只提供约束和事件连接，不直接修改 `data`。

### 14.1 默认约束

- 只有调用方允许拖动的 row 可拖动。
- 目标通过调用方的 `getRowCanDrop` 校验。
- 不能拖到自身、自己的 descendant 或不允许的层级。
- source 和 target 必须属于允许的 DnD group。
- before、inside、after 是三个独立 drop position。
- 过滤、排序、分页、分组、固定和虚拟化都按 row ID 校验，不依赖 DOM index。

### 14.2 数据变更

`onRowDrop` 只返回经过校验的 source、target、position、row 和当前 TanStack row model。Primitive 不执行数组 splice、请求、乐观更新或回滚。调用方更新 data 后重新传入 TanStack options。

### 14.3 与 TanStack feature 的关系

- pagination 默认只允许当前 row model 内移动，跨页移动需要调用方显式允许。
- filtering 默认只允许当前可见 row model 内移动。
- sorting 默认禁止通过拖动改变排序结果，除非调用方关闭 sorting 或提供 reorder policy。
- grouping 默认只允许同组移动，跨组需要 `getRowCanDrop` 明确允许。
- row pinning 的 top、center、bottom 分别校验，不能跨区域拖动。
- virtualization 使用 row ID 解析拖拽目标。

## 15. Primitive 不负责的内容

- selection 列默认放在哪一列。
- 是否默认显示 selection 列。
- toolbar 的布局。
- pagination 的视觉组合。
- 筛选 icon 的主题样式。
- 右键菜单最终视觉主题。
- row drop 后如何修改业务 data。
- row drop 的请求、乐观更新、失败回滚和权限提示。
- Columns 面板从哪里打开。
- UI 是否默认启用 column sizing。

## 16. 示例场景

Primitive 示例使用同一组数据和操作：

1. `rowKey` 使用字符串字段。
2. `rowKey` 使用函数生成复合 key。
3. 使用 `createSelectionColumn`，由用户决定列位置。
4. 使用 `createExpandColumn`，由用户决定列位置。
5. 表头右键菜单，展示图一中的排序、Pin、Autosize、左右移动、Choose Columns 和 Reset Columns。
6. Choose Columns 嵌套菜单，每个列项前带 Checkbox。
7. 表头筛选 icon，active filter 高亮，清除后恢复普通状态。
8. 由 `meta.filter` 驱动的 input、radio-select、checkbox-select 和 custom 筛选 Popover。
9. `columnDef.meta.filter` 自定义筛选组件。
10. Columns 面板切换可见列和拖拽排序。
11. pinned、非 pinned 和分组列的合法与非法 DnD。
12. row DnD 的同组移动、层级移动、禁止跨页和禁止跨排序结果移动。
13. 表头 sticky、body 独立滚动、项目 Scrollbar 和 pinned sticky columns。
14. 可 resize 列的分割线、resize cursor、拖动、reset 和 autosize。
15. 不启用 sizing 时不显示 resize 和 autosize。
16. loading 布尔值与 loading 配置对象。
17. empty、筛选后为空和分页后为空。
18. TanStack sorting、filtering、pagination 原生 state 和 callbacks。
19. RTL、键盘、focus、aria-sort、aria-expanded 和 indeterminate。

## 17. 实施顺序

1. 确定 TanStack 版本、feature 注册方式和各框架 adapter API。
2. 设计 `rowKey` 到 `getRowId` 的单向转换。
3. 实现原子 Primitive 和统一语义 DOM。
4. 实现 Table 的 TanStack instance 连接和基础 row model 渲染。
5. 实现返回标准 `ColumnDef` 的 selection/expand column factory。
6. 实现表头右键菜单，并直接调用 TanStack column/table API。
7. 实现 meta 驱动的 column filter icon、默认 filter panel 和自定义 filter component。
8. 实现 Columns 面板、column visibility 和受约束 column DnD。
9. 实现 sticky header、body viewport、project Scrollbar 和 pinned layout。
10. 根据是否注册 sizing feature，分别实现自然布局或 fixed layout、total table size、resize 和 autosize。
11. 实现 row DnD 约束和 `onRowDrop` 事件连接，不修改业务 data。
12. 在五框架实现原生 adapter 和公开入口。
13. 补齐 Primitive 文档、示例、exports 和 preview manifest。
14. UI 层再决定默认 selection 列、toolbar、pagination、sizing 和视觉布局。

## 18. 设计确认点

1. `rowKey` 采用 `string | (record, index, parent) => string`，并与 `getRowId` 互斥。
2. `loading` 采用 `boolean | LoadingProps` 的单输入设计。
3. 直接使用 TanStack `ColumnDef`、`TableOptions`、feature state 和 callbacks，仅通过 `meta` 增加少量渲染和筛选元数据。
4. selection/expand 只提供 column factory，不在 Primitive 自动插入列。
5. 表头右键菜单、列筛选入口、Columns 面板作为 Primitive 可组合部件提供。
6. 右键菜单的 Choose Columns 使用嵌套列项和 Checkbox。
7. column DnD 按 pinned 区域、group 边界和特殊列规则约束。
8. row DnD 只发出经过校验的 drop 信息，由调用方修改 data。
9. 产生纵向滚动时使用 sticky header、body 独立滚动和项目 Scrollbar。
10. column sizing feature 启用时使用 fixed layout 和 total table size；未启用时不显示 resize/autosize。
11. UI 层之后再决定默认列位置、toolbar、pagination 和 sizing。## 13. Row DnD 详细规则

Row DnD 比 column DnD 多一层数据变更问题。Primitive 只提供约束和事件连接，不直接修改 `data`。

## 19. TanStack 官方示例沉淀矩阵

已按官方 React examples 页面检查基础示例、feature 示例和 specialized 示例。官方示例展示的是 TanStack 原生能力如何组装，不代表每个示例都应变成 Table 的新 API。我们的 Primitive 只沉淀稳定的渲染连接、现有 TanStack feature 和确实需要产品约束的交互。

### 19.1 基础示例

| 官方示例         | 沉淀方式                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| Basic / useTable | 作为 Table 最小使用路径。直接传 `features`、`data`、`columns`，使用 header groups、row model 和 `FlexRender`。 |
| useAppTable      | 作为仓库 Table controller adapter 的参考，保留 TanStack v9 feature 注册和类型推导。                            |
| useLegacyTable   | 只作为迁移资料，不进入新 API。                                                                                 |
| External State   | 直接保留 TanStack `state`、`onXxxChange` 和 updater 语义。                                                     |
| External Atoms   | 支持各框架 adapter 的外部 atom/store 连接，不包装成另一套状态接口。                                            |
| Subscribe        | 用于高频 sizing、virtualization 和外部渲染订阅。                                                               |
| Dynamic Columns  | 支持 columns 动态替换、可见列变化和稳定 column id。                                                            |
| Header Groups    | 作为分组表头、placeholder、`colSpan` 和 header row 渲染的基础。                                                |

### 19.2 应沉淀为 Primitive 能力的 feature

| 官方示例                   | Primitive 设计                                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Cell Selection             | 作为可选 feature adapter。单元格选区与 row selection 是两套状态，不能混为一个 selection 列。                               |
| Cell Spanning              | 支持 `rowSpan`、`colSpan` 和合法 table DOM。span 由 column/cell renderer 或 TanStack cell API 提供。                       |
| Column Filters             | 直接使用 `columnFilters`、filterFns、`column.setFilterValue` 和 `columnDef.meta`。                                         |
| Column Filters Faceted     | 沉淀 `getFacetedUniqueValues`、`getFacetedMinMaxValues`，作为筛选组件的数据源。                                            |
| Bucketed Faceted Filters   | 支持 facet counts 和 bucket renderer，计数来自 TanStack faceting。                                                         |
| Fuzzy Search Filters       | 作为可选 custom filterFn 和 filterMeta 示例，`rankItem`、`addMeta` 和 debounce 属于 feature 配置或业务 adapter。           |
| Column Ordering            | 直接使用 `columnOrder`、`setColumnOrder` 和 `onColumnOrderChange`。                                                        |
| Column Ordering DnD        | DnD provider、sensor 和 collision detection 由框架/现有 Sortable 提供，Table 负责 pinned/group boundary 校验。             |
| Column Pinning             | 直接使用 column pinning state、`getStart`、`getAfter`、visible leaf columns 和 pin APIs。                                  |
| Column Pinning Split       | 作为 split layout adapter 的参考，需要时才采用，不强制所有 Table 使用三块 DOM。                                            |
| Sticky Column Pinning      | 沉淀 sticky start/end、offset、z-index、edge shadow 和 RTL logical properties。                                            |
| Column Sizing              | 直接使用 `getSize`、`getStart`、`getAfter`、`getTotalSize` 和 `resetColumnSizing`。                                        |
| Column Resizing            | 沉淀 resize handle、double click reset、resize direction、`onEnd`/`onChange` 和 transient resizing state。                 |
| Performant Column Resizing | 沉淀 CSS variable 更新和外部 store subscription，避免每个 resize tick 触发整棵 React 树渲染。                              |
| Column Visibility          | 直接使用 `columnVisibility`、`column.getIsVisible`、`toggleVisibility` 和 reset APIs，Choose Columns 使用 Checkbox。       |
| Expanding                  | 直接使用 `expanded`、`getCanExpand`、`getToggleExpandedHandler` 和 `getSubRows`。                                          |
| Expanding Sub Components   | 沉淀 expanded row 的跨列 cell 和 `renderSubComponent` 入口，详情内容由调用方提供。                                         |
| Grouping                   | 直接使用 `grouping`、`groupedColumnMode`、`getGroupingValue` 和 grouping row model。                                       |
| Aggregation                | 直接使用 `aggregationFn`、`aggregatedCell`、`getAggregationValue` 和 aggregation row model。                               |
| Grouped Aggregation        | 作为 grouping + aggregation 的组合示例，支持 group cell、aggregated cell 和 footer。                                       |
| Pagination                 | 直接使用 `pagination`、`pageCount`、`manualPagination`、`autoResetPageIndex` 和 TanStack pagination APIs。                 |
| Row DnD                    | Sortable 负责拖拽，Table 提供 row identity、当前 row model 和 drop boundary 校验，数据数组由调用方更新。                   |
| Row Pinning                | 直接使用 `rowPinning`、`keepPinnedRows`、expanded state 和 pinned row model。                                              |
| Row Selection              | 沉淀 selection column factory 的 TanStack 连接方式，使用 `getIsAllRowsSelected`、`getIsSomeRowsSelected` 和 row handlers。 |
| Sorting                    | 直接使用 `getCanSort`、`getToggleSortingHandler`、`getNextSortingOrder`、sorting state 和 sorted row model。               |

### 19.3 只作为 adapter 或示例

| 官方示例                         | 处理方式                                                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Composable Tables                | 作为 Primitive 组合方式参考。原子部件、slot/snippet、cell/header renderer 可以沉淀，具体 `createTableHook` 不复制为仓库 API。 |
| Custom Plugin                    | 允许传入 TanStack 扩展 feature，不创建 plugin registry。                                                                      |
| Web Worker Row Models            | 作为大数据 adapter 示例，worker 生命周期和数据传输不属于 Table core。                                                         |
| Spreadsheet                      | 不进入基础 Table。编辑单元格、键盘选区、复制粘贴和公式是独立产品能力。                                                        |
| Virtualized Columns              | 作为可选 column virtualization adapter，不能和普通 sticky table 自动混用。                                                    |
| Virtualized Columns Experimental | 只作为实验性性能参考，不进入第一版公共契约。                                                                                  |
| Virtualized Rows                 | 作为可选 row virtualization adapter，复用 row model、row ID 和 Scrollbar。                                                    |
| Virtualized Rows Experimental    | 只作为实验性参考，先不承诺 API。                                                                                              |
| Virtualized Infinite Scrolling   | 作为业务数据加载示例。Table 提供 scroll/end 事件连接，查询和追加 data 由调用方处理。                                          |
| TanStack Form                    | 作为可编辑表格组合示例，Form 状态不进入 Table core。                                                                          |
| TanStack Query                   | 作为服务端分页、筛选、排序和 loading 组合示例，Table 只消费 data、rowCount、loading 和 TanStack state。                       |
| TanStack Router                  | 作为 URL 持久化 state 的组合示例，Table 不接管路由。                                                                          |

### 19.4 从官方示例确定的实现规则

1. `features` 按需注册，不能为了方便默认注册所有 TanStack feature。
2. `ColumnDef` 继续使用 TanStack 原生字段和 `meta`，不创建平行列定义类型。
3. `getRowModel()`、`getHeaderGroups()`、`getVisibleCells()` 是渲染入口。
4. selection、expanded、grouping、pinning、sizing 等状态都由 TanStack state 管理。
5. column DnD 和 row DnD 需要外部 DnD provider，Table 只负责 table-specific constraints 和 commit API。
6. sizing state 可以应用到 semantic table、relative layout 或 absolute layout，Table 不把 sizing 和某一种 CSS layout 绑定。
7. 高性能 resize 使用 CSS variables、外部订阅和每帧合并更新，不能对每个 cell 重复读取和写入复杂对象。
8. 服务端模式使用 `manualPagination`、`manualSorting`、`manualFiltering`、`manualGrouping` 等 TanStack 原生选项，Table 不重新设计 remote mode。
9. row DnD 的真正数据变化属于调用方，官方示例也是通过 `arrayMove` 修改业务 data，而不是由 Table 内部修改。
10. 复杂能力应以可选 feature、adapter 或组合示例提供，基础 Table 保持最小的 TanStack 连接边界。

### 20.6 DnD 生命周期回调

Table 内置 Sortable 后，需要同时提供拖拽生命周期回调。最终顺序如下：

```text
pointer down
→ onColumnDragStart / onRowDragStart
→ onColumnDragMove / onRowDragMove
→ onColumnDragOver / onRowDragOver
→ policy 校验
→ onColumnDragEnd / onRowDragEnd
→ TanStack updater
→ onColumnDrop / onRowDrop
```

取消、未达到激活距离、Escape、组件卸载或目标非法时走：

```text
onColumnDragCancel / onRowDragCancel
```

#### Column DnD 回调

```ts
onColumnDragStart?: (event: TableColumnDragStartEvent<TFeatures>) => void
onColumnDragMove?: (event: TableColumnDragMoveEvent<TFeatures>) => void
onColumnDragOver?: (event: TableColumnDragOverEvent<TFeatures>) => void
onColumnDragEnd?: (event: TableColumnDragEndEvent<TFeatures>) => void
onColumnDragCancel?: (event: TableColumnDragCancelEvent<TFeatures>) => void
onColumnDrop?: (event: TableColumnDropEvent<TFeatures>) => void
```

事件至少包含：

- `activeId`
- `activeColumn`
- `targetId`
- `targetColumn`
- `activeZone`
- `targetZone`
- `groupId`
- `previewOrder`
- `originalOrder`
- `allowed`
- `reason`
- 原始 pointer event 或对应框架事件

`onColumnDragOver` 用于显示当前目标和拒绝原因。它不直接提交 column order。只有 `onColumnDragEnd` 通过 policy 校验后，才调用 TanStack `setColumnOrder`，之后再调用 `onColumnDrop`。

#### Row DnD 回调

```ts
onRowDragStart?: (event: TableRowDragStartEvent<TFeatures, TData>) => void
onRowDragMove?: (event: TableRowDragMoveEvent<TFeatures, TData>) => void
onRowDragOver?: (event: TableRowDragOverEvent<TFeatures, TData>) => void
onRowDragEnd?: (event: TableRowDragEndEvent<TFeatures, TData>) => void
onRowDragCancel?: (event: TableRowDragCancelEvent<TFeatures, TData>) => void
onRowDrop?: (event: TableRowDropEvent<TFeatures, TData>) => void
```

事件至少包含：

- `activeId`
- `activeRow`
- `targetId`
- `targetRow`
- `position: 'before' | 'inside' | 'after'`
- `parentRow`
- `previewIds`
- `allowed`
- `reason`
- `rowModel`
- 原始 pointer event 或对应框架事件

`onRowDragEnd` 只表示手势结束和 policy 结果。它不修改业务 data。业务 data 变更必须在 `onRowDrop` 中由调用方完成。

#### 回调和 Sortable 的关系

项目 Sortable controller 当前已经有 `activeId`、`overId`、`dragging`、`previewItems`、pointer start/update/end 和 overlay 状态。Table 需要让 Sortable controller 增加通用生命周期 callbacks：

- `onDragStart`
- `onDragMove`
- `onDragOver`
- `onDragEnd`
- `onDragCancel`

Table 在这些通用回调上补充 column/row 的 TanStack 对象、pinned/group/row hierarchy policy 和表格专属事件类型。这样 Sortable 仍是通用拖拽能力，Table 负责语义和约束。

`onChange` 继续保留给 Sortable 的 items 预览或最终列表变化。Table 不用 `onChange` 替代 `onDragEnd`，也不把拖拽生命周期压缩成一个最终 change 事件。

#### 拖拽回调错误处理

- `onDragStart` 抛错时取消当前手势，不进入 preview。
- `onDragOver` 抛错时保持当前 preview，记录 `allowed: false`。
- policy 返回 `allowed: false` 时不调用 TanStack updater。
- `onDragEnd` 抛错时清理 overlay 和 motion 状态，但不提交 order/data。
- `onDragCancel` 总是清理 preview、overlay、motion 和 global cursor。
- 回调不会通过 effect、watch 或订阅异步补发，全部在 Sortable action 事件路径中触发。
