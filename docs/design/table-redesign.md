# Table 从 0 重新设计（Primitive + UI，五框架契约）

> 状态：设计稿，待评审。本文推翻 `table-ui.md` / `table-dom-hooks-refactor.md` 的零散补丁，从能力原点重新定义 Table。
>
> 底层：TanStack Table **v9**（`@tanstack/react-table`，headless + `tableFeatures` 插件架构）。所有框架共用 `@tanstack/table-core` 的 `constructTable`（现有 `createDataTableController`），不是自研状态机。

---

## 第一部分：事实基础（先统一认知）

### 1. TanStack v9 的三个正交概念（设计的总钥匙）

v9 把"能力"拆成三块，**必须分开看**，这是过去所有混乱的根源：

| 概念                    | 职责                                 | 例子                                                                |
| --------------------- | ---------------------------------- | ----------------------------------------------------------------- |
| **Feature**           | 提供 state / options / API，**不处理数据** | `rowSortingFeature` 给你 `sorting` state 和 `column.toggleSorting()` |
| **Row Model**         | 可选的客户端数据处理                         | `createSortedRowModel()` 才真的在本地排序                                 |
| **Function registry** | 命名函数实现                             | `sortFns: { alphanumeric }` / `filterFns` / `aggregationFns`      |

推论：

- **服务端表格**：保留 Feature（要 state/API），去掉 Row Model，设 `manualXxx: true`。用户拿 state 去查后端。
- **客户端表格**：Feature + 对应 Row Model + 需要的函数。
- 三者组合由 `tableFeatures({...})` **静态声明**，且 `tableFeatures` 会校验依赖（如 globalFiltering 依赖 columnFiltering）。

> **以上是 TanStack 原生机制（事实基础），不是我们用户要写的东西。** 封装之后（见 4.1）用户永远不碰 Row Model 和 `tableFeatures`：
>
> - 服务端表格（**默认**）：`useTable({ data, columns })` 即可——features 与客户端 row models 全量预绑，`manual*` 内置默认 `true`。row model 在 manual 模式下被官方机制自动短路（Row Models Guide 原话："If in any case the respective feature is disabled or turned off with a 'manual*' table option, the getPre*RowModel will be used instead in that step of the process"）——不白算、也不会本地错排。各组接 `onXxxChange` + `rowCount` 查后端。
> - 客户端处理：**同一个 `useTable`**，对应组里 `manualXxx: false`——预绑的 row model 生效。无模式开关层，模式语义就是 TanStack 原生 `manual*`。
> - `enableXxx` 与 `manualXxx` 正交，管的是两件事：`enableSorting` 管**能力开不开**（UI 上有没有排序入口），`manualSorting` 管**计算在哪边做**（客户端本地 or 服务端）。服务端表格通常是 `enableSorting: true`（保留排序 UI）+ `manualSorting: true`（排序交给后端）；不想让用户排序才是 `enableSorting: false`。
>
> 用户视角速查：
>
> | 你想要 | 写什么 | 不需要写 |
> | --- | --- | --- |
> | 服务端排序/筛选/分页（**默认**） | `useTable({ data, columns })` + 各组 `onXxxChange` 触发请求（分页另加 `rowCount`）；`manual*` 默认已是 `true` | features、row model、manual* |
> | 客户端排序/筛选/分页 | 对应组里 `manualXxx: false` | features、row model |
> | 关掉某个能力 | `enableXxx: false` | — |
> | 某个能力单独切服务端/客户端 | 对应组里改 `manualXxx` | features、row model |

**v9 各 API 的归属（容易混，明确记下）：**

| API | 归属 | 说明 |
| --- | --- | --- |
| feature 对象 / Row Model / `filterFns` `sortFns` `aggregationFns` | `tableFeatures({...})` | 只收这三类插槽，**不收** `enable*` 和 `onXxxChange` |
| `enable*`（`enableSorting` 等） | `useTable({...})` 实例 options | 虽然是 feature 提供的选项，但传在**实例创建**那一步 |
| `onXxxChange`（`onSortingChange` 等） | `useTable({...})` 实例 options | 受控 state 的写回回调 |
| `manual*`（`manualSorting` 等） | `useTable({...})` 实例 options | 服务端模式声明 |
| `useAppTable` | `createTableHook({...})` 的返回值 | 见下 |

**`useAppTable` 是什么：** v9 新增的「可组合表格」API——`createTableHook({ features, ...默认 options })` 建一个**应用级表格工厂**，返回 `{ useAppTable, createAppColumnHelper }`。传入的 options 成为该工厂产出的每个表格的**默认值**；`createAppColumnHelper` 绑定了 features，列定义拿到准确的类型化 API。定位是「一个应用里所有表格共享同一套 features/默认 options」的便捷封装，**可选**，`useTable` 仍然独立存在。对组件库（我们）的意义：我们对外暴露的 `useTable` 可以基于 `createTableHook` 实现，把 Fex 的默认选项/函数注册表绑进去，用户仍可逐实例覆盖。

### 2. 19 个 Stock Feature 全清单（已逐个读官方文档）

按"是否需要 Row Model / 是否需要函数 / 服务端支持"归类：

| #  | Feature | 源码名                       | State                          | 客户端 Row Model           | 函数注册表                                           | 服务端(manual)                   |
| -- | ------- | ------------------------- | ------------------------------ | ----------------------- | ----------------------------------------------- | ----------------------------- |
| 1  | 单元格选择   | `cellSelectionFeature`    | `cellSelection: Range[]`       | 否                       | 否                                               | 否（纯客户端交互）                     |
| 2  | 单元格合并   | `cellSpanningFeature`     | 无（stateless）                   | 否                       | 否                                               | 否（从渲染行派生）                     |
| 3  | 分面      | `columnFacetingFeature`   | 无（派生）                          | `facetedRowModel`（需配 `filteredRowModel`） | 否（三个工厂：rowModel/uniqueValues/minMaxValues）  | 支持自定义 factory                 |
| 4  | 列筛选     | `columnFilteringFeature`  | `columnFilters[]`              | `filtered`              | `filterFns`(18 内置)                              | `manualFiltering`             |
| 5  | 分组      | `columnGroupingFeature`   | `grouping[]`                   | `grouped`               | —                                               | `manualGrouping`              |
| 6  | 列排序(顺序) | `columnOrderingFeature`   | `columnOrder[]`                | 否                       | 否                                               | 不适用（纯 UI 状态）                  |
| 7  | 列固定     | `columnPinningFeature`    | `{start,end}`                  | 否                       | 否                                               | 不适用（纯 UI 状态）                  |
| 8  | 列宽调整    | `columnResizingFeature`   | `columnResizing`(瞬态)           | 否                       | 否                                               | 不适用（依赖 columnSizing）          |
| 9  | 列尺寸     | `columnSizingFeature`     | `columnSizing{}`               | 否                       | 否                                               | 不适用（纯布局状态）                    |
| 10 | 列显隐     | `columnVisibilityFeature` | `columnVisibility{}`           | 否                       | 否                                               | 不适用（纯 UI 状态）                  |
| 11 | 全局筛选    | `globalFilteringFeature`  | `globalFilter`                 | `filtered`              | `filterFns`                                     | `manualFiltering`             |
| 12 | 聚合      | `rowAggregationFeature`   | 无（派生）                          | 可选 `grouped`            | `aggregationFns`(内置)                            | `manualAggregation`           |
| 13 | 展开      | `rowExpandingFeature`     | `expanded`                     | `expanded`              | 否                                               | `manualExpanding`             |
| 14 | 分页      | `rowPaginationFeature`    | `{pageIndex,pageSize}`         | `paginated`             | 否                                               | `manualPagination`+`rowCount` |
| 15 | 行固定     | `rowPinningFeature`       | `{top,bottom}`                 | 否                       | 否                                               | 不适用（纯 UI 状态）                  |
| 16 | 行选择     | `rowSelectionFeature`     | `rowSelection{}`               | 否                       | 否                                               | 不适用（状态可跨页）                    |
| 17 | 排序      | `rowSortingFeature`       | `sorting[]`                    | `sorted`                | `sortFns`(6 内置)                                 | `manualSorting`               |
| —  | 模糊筛选    | **不是 Feature，是配方**        | 复用 global/column filtering     | filtered                | 自定义 `fuzzy` fn + `@tanstack/match-sorter-utils` | 同筛选                           |
| —  | 虚拟滚动    | **不是 Table Feature**      | 由 `@tanstack/react-virtual` 提供 | 否                       | 否                                               | 独立能力                          |

Row Model 执行顺序（固定）：

```
core → filtered → grouped → sorted → expanded → paginated → getRowModel
```

被 `manualXxx` 关闭的那一步用 `getPreXxxRowModel` 跳过。


### 3. 主流库调研（8 个库：React / Vue / 框架无关）

不再只看 antd。下表覆盖 headless 引擎、React 开箱库、Vue 开箱库、商业网格；后面按 7 个维度横向对比，每个维度给出**共识 / 分歧 / 对我们的直接影响**。

| 库                      | 生态                 | 定位                 | 配置入口                               | 开关风格                         | 交互入口                                               | 服务端模式                                       |
| ---------------------- | ------------------ | ------------------ | ---------------------------------- | ---------------------------- | -------------------------------------------------- | ------------------------------------------- |
| **TanStack Table v9**  | 框架无关               | headless 引擎        | `tableFeatures({...})` + row model | feature flag 静态声明            | 无 UI，用户自己绑                                         | `manualXxx` + 去掉 row model                  |
| **antd Table**         | React              | 开箱即用               | `columns` + Table props            | 直接布尔/枚举                      | `onRow/onCell/onHeaderRow` **返回 props**            | 受控 state + 自行请求                             |
| **MUI X DataGrid**     | React              | batteries-included | `columns` + DataGrid props         | **`disable*` opt-out**（默认全开） | `onRowClick` 事件 + `getRowClassName`                | `*Mode:'server'` + `*Model/on*Change`       |
| **MRT**                | React（TanStack 封装） | 电池封装               | options 对象                         | **`enable*` opt-in**（60+）    | 事件 + render 函数                                     | state 可选受控                                  |
| **AG Grid**            | 框架无关               | 企业网格               | `columnDefs` + `gridOptions`       | 直接布尔（`pagination:true`）      | `onRowClicked` 事件 + `getRowStyle`                  | `rowModelType` 四态 + datasource              |
| **KendoReact Grid**    | React              | 商业网格               | `<GridColumn>` + Grid props        | 直接布尔/枚举                      | `onRowClick` + `rowRender/cellRender`              | `state + onStateChange`                     |
| **Element Plus Table** | Vue                | 开箱即用               | `<el-table-column>` + Table props  | 直接布尔 / `sortable="custom"`   | `@row-click` 事件 + `row-class-name` 函数              | `@sort-change`/`@filter-change` 事件          |
| **PrimeVue DataTable** | Vue                | 开箱即用               | `<Column>` + DataTable props       | 直接布尔/枚举                      | `@row-select` 事件 + `#body` slot                    | `lazy + totalRecords + @page/@sort/@filter` |
| **Vuetify VDataTable** | Vue                | 组件化                | `headers` + VDataTable props       | 直接布尔/枚举                      | `row-props/cell-props` **返回 props** + `#item` slot | `serverItemsLength + @update:options`       |

#### 维度 1 — 能力配置归属：**高度一致**

所有库都是同一套二分，没有例外：

- **列定义上**：排序是否可用、过滤选项/方式、列宽、固定、对齐、格式化、编辑器、单元格渲染。
- **Table 顶层**：数据源、`rowKey`、分页、选择模式、展开状态、整体外观（边框/密度/高度）。

唯一分歧：合并单元格 —— Element Plus 用 Table 顶层 `span-method`，其余全部放列上（见维度 4）。

→ **对我们**：`ColumnDef.meta`（span/align/ellipsis）+ Table 顶层 `enable*`/配置对象，与主流一致。不允许再冒出第三种放法。

#### 维度 2 — 开关命名：**三派**

- `enable*` opt-in（默认关，开才启用）：MRT、TanStack。
- `disable*` opt-out（默认全开，关才禁用）：MUI X（`disableColumnFilter`/`disableColumnMenu`/`disableRowSelectionOnClick`…）。
- 直接布尔/枚举：antd、Element Plus、PrimeVue、Vuetify、AG Grid、KendoReact（多数派）。

→ **对我们**：选 **`enable*` opt-in**，与底层 TanStack feature flag 同构；但只对"默认关闭"的能力（排序、筛选、DnD、右键、列宽调整）设开关，基础渲染/行号不设开关。**不复制 MRT 的 60+ 开关**——克制是我们的定位。

#### 维度 3 — 用户交互入口：**两派**

- **返回 props 的函数**：antd `onRow(row)=>attrs` / `onCell` / `onHeaderRow`；Vuetify `row-props` / `cell-props`。一个入口覆盖 click/dblclick/contextmenu/hover/`data-*`。
- **事件回调 + 样式函数**：MUI `onRowClick` + `getRowClassName`；Element Plus `@row-click` + `row-class-name`；AG Grid `onRowClicked` + `getRowStyle`；PrimeVue 事件 + slot；KendoReact `rowRender` + `onRowClick`。

两派都能"点行触发逻辑"，但返回 props 的一派表达力更强，且不需要为每个事件开一个 prop。

→ **对我们**：采用 **antd 风格 `onRow/onHeaderRow/onCell/onHeaderCell` 返回原生 attrs**（用户已认可）。样式函数由结构化 `classNames`/`styles` 覆盖，不再另开 `rowClassName` 函数版。

#### 维度 4 — 合并单元格：**列上是主流（4:1）**

- 列上配：antd `onCell` 返回 `{colSpan,rowSpan}`（0 不渲染）、AG Grid `colDef.colSpan/rowSpan` 回调、MUI colDef `colSpan/rowSpan`、PrimeVue Column `colSpan/rowSpan`。
- Table 顶层配：Element Plus `span-method({row,column,rowIndex,columnIndex}) => [rowspan,colspan]`。

→ **对我们**：列 `meta.span` 静态值 + `onCell` 返回 span 动态值，0 不渲染 —— 完全对齐 antd 派共识。

#### 维度 5 — 服务端模式：**模式开关 + 状态回调**是共同本质

| 表达法                                                   | 库            |
| ----------------------------------------------------- | ------------ |
| `manualXxx` + 去掉 row model                            | TanStack     |
| `*Mode:'server'` + `*Model/on*Change`                 | MUI X        |
| `rowModelType` 四态 + datasource                        | AG Grid      |
| `sortable="custom"` + `@sort-change`/`@filter-change` | Element Plus |
| `lazy + totalRecords + @page/@sort/@filter`           | PrimeVue     |
| `state + onStateChange`                               | KendoReact   |
| `serverItemsLength + @update:options`                 | Vuetify      |

本质全是"**声明数据来源模式 + 状态变化回调，用户自己取数**"。

→ **对我们**：保留 `useTable` 的 `manual*` + `onXxxChange`（与 TanStack/MUI 同构）。AG Grid/PrimeVue 式 `dataSource` 一站式配置是可选后续，不是初版必需。

#### 维度 6 — 受控状态：**一 feature 一 model 一回调**

MUI（`sortModel/onSortModelChange`、`paginationModel/onPaginationModelChange`、`columnVisibilityModel/onColumnVisibilityModelChange`）与 TanStack（`state.sorting` + `onSortingChange`）同构；KendoReact 是单一 `state + onStateChange` 的另一派。

→ **对我们**：保持 TanStack 的细粒度回调（`onSortingChange` 等），不引入第二套总 state；受控 state 切片经分组收进各组（组内 `state` 键，见 4.1），文档示例一律分组写法。

#### 维度 7 — 命令式 API：**ref 是绝对共识**

AG Grid `api` / MUI `apiRef = useGridApiRef()` / Element Plus Table `ref` exposes（`clearSelection`/`clearSort`/`scrollTo`/`doLayout`）/ PrimeVue ref（`exportCSV`/`reset`/`scrollTo`）/ Vuetify expose。全部是**句柄对象**，不是裸 DOM。

→ **对我们（纠正原设计）**：删 `scrollRef`，`<Table ref={ref}>` 暴露一个 `TableHandle`：`scrollTo(x,y)` 内部操作滚动视口，另有 `clearSelection/clearSort/clearFilter` 等。用户拿 ref 就能滚动，满足"给一个 ref 就能滚"的诉求，同时不泄漏 DOM 结构。`onScrollChange` 改名 `onScroll`（事件），用于虚拟滚动/加载更多。

#### 维度 8 — 虚拟滚动：内建是多数派

AG Grid（row model 自带，只渲染可视区）、MUI（`disableVirtualization` 可关）、KendoReact（`virtual`）、PrimeVue（`virtualScrollerOptions`）内建；Vuetify 拆出 `VDataTableVirtual` 独立变体；Element Plus 无内建。

→ **对我们**：保持"辅助"分类 —— 内置 Virtualizer（`virtual` 开关），"加载更多"用 `onScroll` 接数据，与多数派一致。

#### 调研总结：我们到底学谁

**共性直接采用**（8 库高度一致）：列能力进列定义、表格能力进 Table 顶层；服务端 = 模式开关 + 状态回调；一 feature 一 model 一回调；`ref` 暴露句柄（含 `scrollTo`）；合并单元格放列上。

**分歧中做选择**：能力开关用 TanStack 原生 `enable*` options，**声明位置在 `useTable`（建实例那一步），组件上不重复暴露**（学 MRT——其 `enable*` 全在 `useMaterialReactTable(options)`，组件只收 `table`；但克制，不复制其 60+ 开关）；交互入口用 `onRow/onCell` 返回 props（学 antd/Vuetify，表达力最强）；虚拟滚动内建（学 AG Grid/MUI）。

**明确不学**：MRT 的 60+ 开关全暴露（心智负担）；MUI 的 `disable*` opt-out（与 TanStack feature flag 语义相反，两套会打架）；Element Plus 的 Table 顶层 `span-method`（列上是主流）。

### 4. 当前仓库架构事实

- `createDataTableController` = `constructTable(@tanstack/table-core)` + store 绑定，**当前已经是 v9**。
- `core/table/features/*` 是自研的**视图辅助**（filter state 归一化、pinning 几何、selection 渲染等），不替代 TanStack feature。
- `useTable` / `tableFeatures` / ColumnDef 全部从 `@tanstack/react-table` 导入。
- 现有 37 个 UI 示例、36 个 Primitive 示例，一一对应（UI 独有 `semantic-styles`）。
- 契约规范：`docs/conventions/component-contract.md`（五框架 × Primitive/UI 一致、UI 是 Primitive 快捷封装、逻辑进 core）。

---

## 第二部分：设计目标与原则

### 目标

1. **明确想要什么**：一个基于 TanStack v9、五框架一致、Primitive/UI 分层的表格组件。
2. **能力内置 vs 外置有清晰规则**：不再出现"某个能力到底该用户写还是组件写"的争论。
3. **用户顺手**：常见能力开关即用，高级能力给辅助代码但仍由用户控制数据和 UI。
4. **消灭 DOM 接线外泄**：用户不写 `ref`/`data-*`/`getItemProps`/`cloneElement`。

### 五条原则

1. **Feature 归 Table，数据归用户**：state/API 由 Table 提供；数据从哪来、怎么查后端永远用户决定。
2. **交互有正规入口**：`onRow`/`onHeaderRow`/`onCell`/`onHeaderCell`（antd 风格）——用户挂 `onClick`/右键/鼠标事件。内部接线（DnD/缩进/a11y）绝不占这些入口。
3. **客户端/服务端同构**：同一套 `enable*` API，客户端加 row model、服务端加 `manual*` + 回调，UI 不变。
4. **静态配置用值，动态接线用 handler**：能用静态值表达的（`span`、`width`、`fixed`）不用 `getXxx()` 回调。
5. **跨框架只用数据 + 回调 + 开关**：契约层禁止 `ReactElement`/`cloneElement`/任何框架专属节点类型。

---

## 第三部分：能力三层分类（核心产出）

把 19 个 feature + 表格通用能力分成三类：

- **【内置】Built-in**：UI 层一个开关/配置就启用，DOM 接线、控件、样式全内部完成。
- **【辅助】Assisted**：Table 提供辅助函数/部件/hook，但数据处理或 UI 编排仍由用户控制（如服务端查询、自定义渲染）。
- **【外置】External**：Table 不管，用户用 TanStack 原生 API 或第三方库自己实现；我们只保证不冲突、提供文档。

### 3.1 逐 feature 分类表

| Feature / 能力                | 分类 | UI 层暴露                                             | Primitive 层暴露                                             | 说明                                   |
| --------------------------- | -- | -------------------------------------------------- | --------------------------------------------------------- | ------------------------------------ |
| 基础渲染（列/行/单元格/分组表头）          | 内置 | `<Table columns data>`                             | `TableRoot` + 部件                                          | 无需声明，默认                              |
| **行选择** rowSelection        | 内置 | `rowSelection` 组 + 自动插入选择列                        | `createSelectionColumn` + state                           | 内置 checkbox/radio 列、全选、跨页选           |
| **行号**                      | 内置 | `rowNumber` options（useTable，自动插入）                | `createRowNumberColumn`                                   | 默认表头"序号"，当页/全量                       |
| **排序** rowSorting           | 内置 | `enableSorting` + `TableColumnSortButton`          | 同按钮 + `column.getToggleSortingHandler`                    | 客户端/服务端同构；多列由开关控制                    |
| **列筛选** columnFiltering     | 内置 | `enableColumnFilter` + `TableColumnFilterPanel`    | 同部件                                                       | 筛选 UI 内置，值/函数用户可覆写                   |
| **全局筛选** globalFiltering    | 内置 | `toolbar` 内置搜索框                                    | `table.setGlobalFilter`                                   | 服务端模式接 `onGlobalFilterChange`        |
| **分页** rowPagination        | 内置 | `pagination` 配置                                    | `table.nextPage()` 等 + Pagination 部件                      | 服务端 `rowCount`/`pageCount`           |
| **展开** rowExpanding         | 内置 | `expanded` 组 + 自动插入展开列（`column` 配置）               | `createExpandColumn` + `row.toggleExpanded()`             | 树 + 详情面板；服务端 `manualExpanding`       |
| **分组** columnGrouping       | 内置 | `enableGrouping` + `groupBy`                       | feature + `createGroupedRowModel`                         | 分组行渲染内置                              |
| **聚合** rowAggregation       | 辅助 | `footer` 配置 + `aggregationFn`                      | `column.getAggregationValue()`                            | 聚合函数注册表、footer 渲染辅助，值用户定             |
| **列固定** columnPinning       | 内置 | `columnPinning` 配置 / 列 `fixed:'start'\|'end'`      | feature + `getStart/EndVisibleLeafColumns`                | sticky CSS 内置                        |
| **行固定** rowPinning          | 内置 | `rowPinning` 配置                                    | feature + `getTop/Center/BottomRows`                      | 顶部/底部区域                              |
| **列显隐** columnVisibility    | 内置 | `TableColumnsPanel`                                | `column.toggleVisibility()`                               | 独立列管理面板组件                            |
| **列顺序** columnOrdering      | 内置 | `enableColumnOrdering`                             | feature + `setColumnOrder`                                | 见 DnD                                |
| **列尺寸** columnSizing        | 内置 | 列 `width/minWidth/maxWidth`                        | `column.getSize()`                                        | 静态值配置                                |
| **列宽调整** columnResizing     | 内置 | `enableColumnResizing` + `TableColumnResizeHandle` | `header.getResizeHandler()`                               | 拖拽手柄内置                               |
| **单元格合并** cellSpanning      | 内置 | 列 `meta.span` + `onCell` 返回 span                   | `spanRows`/`spanColumns` + `cell.getRowSpan/getColSpan()` | 表头静态 `colSpan`；数据格 `onCell` 返回 0 不渲染 |
| **虚拟滚动** (TanStack Virtual) | 辅助 | `virtual` 配置（内置 Virtualizer，行/列两轴）         | `TableVirtualBody` + `useVirtualizer`                     | 加载更多用 `onScroll`，用户接数据               |
| **单元格选择** cellSelection     | 辅助 | `enableCellSelection`（提供 state/handler）            | `cell.getSelectionStartHandler` 等                         | 键盘/复制用户实现，Table 给选区边界与高亮             |
| **分面** columnFaceting       | 辅助 | `getFacetedUniqueValues` 接入筛选面板                    | feature + faceted factories                               | 提供计数/范围，UI 由筛选面板消费                   |
| **模糊筛选**                    | 外置 | —                                                  | 文档配方                                                      | 自定义 `filterFn` + match-sorter-utils  |
| **行编辑 / 单元格编辑**             | 外置 | —                                                  | `onCell` 挂编辑器                                             | 无内置编辑状态机，用户自管                        |
| **列/行拖拽**                  | 辅助 | `columnDrag` / `rowDrag` 配置（生命周期回调式）             | `useSortable` / sortable 部件                               | 几何在 core，DOM 接线内部化，提交随 `onDragEnd`   |
| **右键菜单**                    | 内置 | `contextMenu` 配置                                   | `TableColumnContextMenu`                                  | 开启才给 th 绑 `context-menu`             |
| **服务端数据获取**                 | 外置 | —                                                  | —                                                         | 用户用 TanStack Query 等，Table 只消费 state |
| **复制到剪贴板 / 键盘导航**           | 外置 | —                                                  | —                                                         | 用户实现，Table 提供 cell 选区 API            |

> 内置/辅助/外置的判据：**"DOM 接线 + 默认控件 + 默认样式"是否都由组件提供**。全是→内置；只提供逻辑/API 或控件✓但数据用户控→辅助；完全没有→外置。
>
> 上表"UI 层暴露"列描述的是能力在 UI 层**如何呈现**：其中 `enableSorting`/`enableGrouping`/`enableRowSelection` 等开关一律指 **`useTable` 的 TanStack 原生 options**（能力声明在建实例那一步），不是 `<Table>` 的 prop；`<Table>` 只收 §4.3 列出的纯渲染配置。
>
> 注意区分两件事：上表"内置/辅助"说的是 **UI 呈现程度**（辅助 = 逻辑给了但 UI 编排归用户）；而封装 `useTable` 的默认集合（`defaultFeatureSet`）是**全量预绑**，不分内置/辅助——`columnFaceting`/`cellSelection` 这类辅助 feature 的注册也在默认里，保证后续用到任何能力都不需要改封装代码。

### 3.2 每条能力为什么这样分类（摘要）

- **行选择/排序/筛选/分页/展开/分组/固定/显隐/尺寸/合并单元格**：这些有确定的 DOM 形态（checkbox、箭头、筛选框、分页器、缩进、sticky 偏移、span），可以且应该内置。antd/MRT 全部内置。
- **聚合**：值有意义但展示形式多样（footer、分组行、合计行），提供函数与渲染位，值由用户定 → 辅助。
- **虚拟滚动**：Virtualizer 可内置，但"加载更多"必须用户接数据 → 辅助 + `onScroll`。
- **单元格选择**：选区算法可内置，但键盘导航、复制格式高度业务相关 → 辅助。
- **DnD**：拖拽几何可内置，落地顺序必须用户写回数据源 → 辅助（回调式）。
- **模糊筛选/编辑/服务端获取**：无默认形态或纯业务 → 外置。

---

## 第四部分：API 设计

### 4.1 使用流程（用户视角，React 示例）

**两个 useTable，先分清：**

- **TanStack 原生 `useTable`**：headless，要求用户自己组装 `tableFeatures`（features + row models + 函数注册表）。太分散，是本节要解决的第一问题。
- **我们封装的 `useTable`**（对齐 MRT 的 `useMaterialReactTable` 做法，但只预绑 + options 分组，不做语义翻译）：包住 TanStack 的 `useTable`，**全量预绑 feature**，`useTable({ data, columns })` 即可用。返回的仍是标准 TanStack table 实例。

`<Table>` 永远只收 `table` 实例——两条路径产出的实例同类型，组件无法也不需要区分。

**职责划分（MRT 同款两段式，已核实其官方文档）**：MRT 的全部 `enable*` 开关都在 `useMaterialReactTable(options)` 里，组件只收 `table`。我们也一样——

- **能力声明（有没有这个能力、数据怎么处理）→ 全部在 `useTable`**。开关就是 TanStack v9 原生 options（`enableSorting`/`enableRowSelection`/`enableColumnFilters`/`enableGrouping`/`enableColumnResizing`…），按 feature 分组传入（见下"options 分组"），不是我们发明的第二套。
- **渲染配置（有状态后 UI 怎么呈现）→ 才是 `<Table>` 的 props**。Table 读实例自动适配：features 里有 sorting 才渲染排序按钮，state 里有 pagination 才渲染分页器。组件上**禁止**出现与 `useTable` 重复的能力开关。

```tsx
import { Table, useTable } from '@fex-design/react/ui/table'

// ── 层级 1：开箱即用（默认服务端：manual* 内置 true，UI 与状态开箱即有）──
const table = useTable({ data, columns, getRowId: (r) => r.id })
<Table table={table} />
// 排序按钮/筛选面板/分页器/选择列/展开列…UI 与状态开箱即有，<Table> 自动适配渲染；
// 各组接 onXxxChange + rowCount/pageCount 拿 state 查后端（manual* 已默认 true，无需写）

// ── 某个能力改纯前端处理：对应组里 manualXxx: false，同样不加任何模式开关 ──
// sorting: { manualSorting: false } → 预绑的 sortedRowModel 生效，本地排序

// ── 层级 2：实例 options 配置（还是同一个 useTable）──
const table = useTable({
  data, columns,
  getRowId: (r) => r.id,
  // 同一 feature 的一切都在它的组里：开关、manual*、受控 state 切片、onXxxChange
  // 组内键名 = TanStack 原生 option 名，内部原样展开；组内 state 是保留键（该 feature 的 state 切片）
  sorting:      { enableSorting: true, state: sorting, onSortingChange: setSorting },
  rowSelection: { enableRowSelection: true, state: rowSelection },
  grouping:     { enableGrouping: true },
  // 服务端分页：同样全在 pagination 组里
  pagination: { manualPagination: true, rowCount: total, onPaginationChange: fetchPage },
})

// ── 层级 3：features 覆盖（逃逸舱：加减 feature / 精确控制）──
// 默认集合导出为普通对象（defaultFeatureSet，官方 stockFeatures 同款形态），
// 所以加减 feature 都是普通对象操作，不需要"全部抄一遍再删"：

// 去掉一个：解构剔除，再把剩余的展开回 tableFeatures()
import { tableFeatures, defaultFeatureSet } from '@fex-design/react/ui/table'
const { cellSelectionFeature, ...rest } = defaultFeatureSet
const table = useTable({ data, columns, features: tableFeatures({ ...rest }) })

// 加一个（默认全量 + 自定义 feature）：同一个入口，展开合并
const features = tableFeatures({ ...defaultFeatureSet, densityPlugin })
const table = useTable({ data, columns, features })

// 也可以从零自己挑（极致体积）：
import { tableFeatures, rowSortingFeature, createSortedRowModel } from '@tanstack/react-table'
const table = useTable({
  data, columns,
  features: tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() }),
})
// 或完全绕开我们，直接用 TanStack 原生 useTable 建实例 —— <Table table={...}> 照样认

// 组件只管渲染
const tableRef = useRef<TableHandle>(null)
<Table
  ref={tableRef}               // 句柄对象，tableRef.current.scrollTo(...) 直接可用
  table={table}
  pagination={{ pageSizeOptions: [5, 10, 20], showTotal: true, showQuickJumper: true }}
                               // ↑ 纯渲染配置；有 pagination state 才渲染分页器
  virtual
  columnDrag                          // 列拖拽：传配置即开启，提交内部走 setColumnOrder
  contextMenu={{ items: ['pin', 'visibility', 'autosize'] }}
  onRow={(row) => ({ onClick: () => openDetail(row.original) })}
  onCell={(cell) => cell.column.id === 'amount'
    ? { colSpan: cell.row.original.isSummary ? 2 : 1 } : undefined}
  onScroll={({ top, max }) => max - top < 200 && loadMore()}
  classNames={{ root, head, row, cell }}
  styles={{ root, row }}
/>
```

**options 分组（聚合，不是翻译）：** 分散的 `enableXxx` / `manualXxx` / `onXxxChange` 让用户在一个对象里堆十几项、还不知道哪几项是相关的。封装 `useTable` 提供**按 feature 分组**的入口：组名 = 该 feature 的 state 名（与 TanStack 对齐），**组内键名 = TanStack 原生 option 名**，useTable 内部只是解构 + 展开——没有语义映射、没有第二套命名；默认值按 feature 写在 `defaultGroups` 里，形状与用户传的组一致（见下）：

```ts
// 每个 feature 的默认配置——形状和用户传的组一模一样（键名 = TanStack 原生 option 名）。
// 内置全部 feature ⇒ 这里按 feature 逐组写出默认值，新增/改默认值只动对应那一行。
const defaultGroups = {
  sorting:       { manualSorting: true },              // 服务端默认，用户组里写 false 即切客户端
  columnFilters: { manualFiltering: true },            // column + global 共用这一个
  globalFilter:  {},
  pagination:    { manualPagination: true },
  rowSelection:  {},
  expanded:      { manualExpanding: true },
  grouping:      { manualGrouping: true },
  columnPinning: {}, rowPinning: {}, columnVisibility: {},
  columnOrder:   {}, columnSizing: {}, columnResizing: {}, cellSelection: {},
} as const

// 组名不硬编码：按规则识别——对象型 input 一律是组（组内 state 是保留键），
// 仅这 3 个 TanStack 原生对象型扁平 option 例外。新 feature 自动成为组，无清单要维护
const flatObjectOptions = new Set(['initialState', 'meta', 'defaultColumn'])

export function useTable({ features, state, ...input }) {
  const activeFeatures = features ?? defaultTableFeatures
  // 先把所有默认组摊平铺底：{...defaultSorting, ...defaultPagination, ...}
  const merged = Object.assign({}, ...Object.values(defaultGroups))
  const stateBag = {}        // 从各组拆出的 state 切片
  const flat = {}            // 扁平逃生舱项
  for (const [key, value] of Object.entries(input)) {
    const isGroup = value && typeof value === 'object'
      && !Array.isArray(value) && !flatObjectOptions.has(key)
    if (!isGroup) { flat[key] = value; continue }
    const { state: slice, ...userOptions } = value
    // 核心就这一行：默认在前、用户在后，同名键用户覆盖——包括把 manual* 改成 false
    Object.assign(merged, defaultGroups[key] ?? {}, userOptions)
    if (slice !== undefined) stateBag[key] = slice // 组名 = TanStack state 切片名，机械组装
  }
  return useTanstackTable({
    features: activeFeatures,
    ...merged,               // 默认 + 各组覆盖后的最终 options
    ...flat,                 // 扁平项最后，显式覆盖一切（getRowId / meta / initialState…）
    state: { ...stateBag, ...state },  // 组内切片铺底；顶层 TanStack 形状 state 包仍可用（扁平逃生舱，后写覆盖）
  })
}
```

**默认值就写在 feature 旁边，不另立清单：** `defaultGroups` 每个键对应一个 feature，值就是“如果用户什么都不传时会展开进 `useTable` 的 options”——`sorting: { manualSorting: true }` 和用户的 `pagination: { manualPagination: false }` 是同一种东西。合并就两步：先摊平所有默认组铺底，再逐组 `Object.assign(merged, defaultGroups[key] ?? {}, userOptions)`——用户组永远在后，所以 `manual*: false` 能盖掉默认的 `true`。加新 feature 时：注册进 `defaultFeatureSet` + 在 `defaultGroups` 加一行默认值（没有默认值就是空对象），用户那边零改动。`flatObjectOptions` 是唯一保留的例外清单（TanStack 原生只有 `initialState`/`meta`/`defaultColumn` 三个对象型扁平 option）；自定义 feature 若有对象型 option 不想被当组，塞进 `meta` 或走逃逸舱。

| 组 | 代表 options（完整清单以 TanStack 类型定义为准） |
| --- | --- |
| `sorting` | `enableSorting` / `manualSorting` / `onSortingChange` / `sortDescFirst` / `maxMultiSortColCount` |
| `columnFilters` | `enableColumnFilters` / `manualFiltering` / `onColumnFiltersChange` |
| `globalFilter` | `enableGlobalFilter` / `onGlobalFilterChange` |
| `pagination` | `enablePagination` / `manualPagination` / `pageCount` / `rowCount` / `autoResetPageIndex` / `onPaginationChange` |
| `rowSelection` | `enableRowSelection` / `enableMultiRowSelection` / `enableSubRowSelection` / `onRowSelectionChange` |
| `expanded` | `enableExpanding` / `manualExpanding` / `autoResetExpanded` / `paginateExpandedRows` / `onExpandedChange` |
| `grouping` | `enableGrouping` / `manualGrouping` / `onGroupingChange` |
| `columnPinning` | `enableColumnPinning` / `onColumnPinningChange` |
| `rowPinning` | `enableRowPinning` / `onRowPinningChange` |
| `columnVisibility` | `onColumnVisibilityChange` |
| `columnOrder` | `enableColumnOrdering` / `onColumnOrderChange` |
| `columnSizing` / `columnResizing` | `onColumnSizingChange` / `columnResizeMode` 等 |
| `cellSelection` | `onCellSelectionChange` 等 |

- **归组规则**：每个 `enableXxx` / `manualXxx` / `onXxxChange` 及该 feature 独有的 option 只归一个组；跨 feature 共用的 option（如 `manualFiltering` 同时管列筛选与全局筛选）归主 feature 组（`columnFilters`）。组与组之间无共享键，展开不冲突。**受控 state 也归组**：组内 `state` 是保留键，携带该 feature 的 state 切片（组名 = TanStack state 切片名，组装是机械操作）；顶层 TanStack 形状的 `state` 包仍可用作扁平逃生舱，后写覆盖组内切片。
- **扁平逃生舱**：分组是可选的糖。任何 TanStack 扁平 option 照常可用（`getRowId` / `getSubRows` / `meta` / `initialState`…），展开顺序保证后写的扁平项可覆盖组内同名项；不传任何组 = 纯 TanStack 扁平写法。终极逃逸舱仍是 TanStack 原生 `useTable`。
- **跨框架**：五个框架的封装提供同一套分组（各自接 `@tanstack/vue-table` / `solid-table` 等适配层），组名与组内键名跨框架一致，差异只在框架原生的 state 写法。

**UI ↔ table 实例的数据流（以分页为例，其余 feature 同构）：** 内置分页器和 row model 之间没有直接连线，双方都只认 table 实例的 state：

```
分页器 onChange → table.setPagination(next) → table 内部 state 更新
    ├─ 客户端分页（manualPagination: false）：useTable 重渲染 → paginatedRowModel
    │   按 {pageIndex,pageSize} 从筛选/排序后的全量数据重新切片 → 表格行自动更新
    └─ 服务端分页（manualPagination: true，默认）：row model 短路（data 原样返回），
        onPaginationChange(updater) 触发 → 用户发请求 → 新 data 传入 → 表格更新
```

**客户端分页示例（不写 state）：** TanStack 的 state 有内部默认存储（非受控模式）——组里不传 `state`，pageIndex/pageSize 存在 table 实例内部，翻页时 `paginatedRowModel` 自动按新值重切片：

```tsx
// 全量数据在前端，切换到客户端切片：一个 manualPagination: false
const table = useTable({
  data,                              // 全量数据（不是某一页）
  columns,
  pagination: { manualPagination: false },   // manual* 默认 true（服务端默认），客户端分页显式改回 false
})
<Table table={table} pagination={{ showTotal: true, pageSizeOptions: [10, 20, 50] }} />
// 分页器自动渲染：展示读 table 内部 state，翻页内部调 setPagination → row model 重切片。
// 想要初始页码/页大小：pagination 组里写 initialState 类选项或扁平传 initialState: { pagination: { pageSize: 20 } }
```

**什么时候才真的要写受控 state**——只有你想自己持有这份状态，最典型是页码同步到 URL。受控也全在组里：组内 `state` 键携带该 feature 的 state 切片：

```tsx
const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
const table = useTable({
  data, columns,
  pagination: {
    manualPagination: false,
    state: pagination,               // 受控：该 feature 的 state 切片放组内（组内 state 是保留键）
    onPaginationChange: (updater) => setPagination(
      typeof updater === 'function' ? updater(pagination) : updater),
  },
})
// 顺手把 pagination 写进 URL query，刷新/分享后恢复页码——这是受控的唯一常见理由
```

普通业务不需要受控就不写——写了反而多一份要维护的状态。
- **分页器的显示与动作都由 table 实例托管**：显示值读 `table.getState().pagination`，页数来自 `table.getPageCount()`（客户端自动 `ceil(总行数/pageSize)`；服务端必须传 `rowCount`/`pageCount`，因为当前页 data 算不出总数）；onChange 调 `table.setPagination()` / `nextPage()` / `setPageSize()` 等 table API——分页组件不直接连用户的请求函数。
- **内置分页器的 onChange 是 `<Table>` 内部接线，用户不写**：`<Table table={table} pagination={{...}}>` 内部完成"读 state 展示 + onChange 调 `table.setPagination`"，用户只写纯渲染配置（`showTotal`/`pageSizeOptions` 等）。用户唯一写的回调是 `useTable` 里的 `onPaginationChange`——服务端模式在此发请求，客户端模式连它都不用写。
- **分页器的 onChange 和 `onPaginationChange` 不是两个用户入口，是同一动作的两层**：分页器 onChange 是 `<Table>` 内部接线（内部调 `table.setPagination`），`onPaginationChange` 是 TanStack 在 state 更新后发出的回调。顺序是「分页器 onChange（内部）→ `setPagination` → state 更新 → `onPaginationChange`（用户）」——用户只写后者。
- **翻页和改 pageSize 都走同一个 `onPaginationChange`**（TanStack 契约，`setPageSize()`/`nextPage()` 等 table API 也走它，不绕过）。想区分就 diff 前后状态：
  ```ts
  pagination: {
    onPaginationChange: (updater) => {
      const prev = table.getState().pagination
      const next = typeof updater === 'function' ? updater(prev) : updater
      if (next.pageSize !== prev.pageSize) track('pageSize', next.pageSize)   // 用户改了每页条数
      else if (next.pageIndex !== prev.pageIndex) track('page', next.pageIndex) // 用户翻页
      fetchPage(next)       // 服务端模式：请求；客户端模式省略这行，row model 自动重切片
    },
    rowCount: total,
  }
  ```
- **服务端默认模式（无需自持 state）**：组里只传 `onPaginationChange`——回调收到的 `updater` 可能是函数（TanStack 约定），先解析出值再发请求：
  ```ts
  pagination: {
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater(table.getState().pagination) : updater
      fetchPage(next)          // 请求后 state 已在 table 内部更新，分页器显示自动跟随
    },
    rowCount: total,
  }
  // 当前页码/每页条数随时可读：table.getState().pagination
  ```
- **外置/自定义分页器（替换内置 UI 时）**：不用内置分页器也零 state——展示值从 `table.getState().pagination` 读（唯一事实源），onChange 里把用户动作翻译成 table API：`onChange={(page, size) => table.setPagination({ pageIndex: page - 1, pageSize: size })}`。自己存一份页码 state 反而会造成双事实源漂移。
- **受控模式（想自己持有 state 时）**：全部收在组内——`pagination: { state, onPaginationChange }`，组内 `state` 键携带该 feature 的 state 切片。这是 §6 remote-data 示例的写法，两种接法都合法，按需选择。
- **这个模式对全部 feature 一致**：sorting/筛选/选择/展开同理——UI 调 table API 改 state，客户端模式 row model 自动重算，服务端模式 `onXxxChange` 回调发请求。用户接线点永远只有 `onXxxChange`，不存在"组件和 row model 手动对接"这种步骤。

**特殊列自动插入（selection / expander / rowNumber）：** 选择列、展开列、行号列默认自动插入，不再要求用户手拼工厂列。**三个列完全同款 API**——配置一律是 `column: SpecialColumnConfig`，一种包装、一种形状，`position` 一律是对象：

```ts
useTable({
  data, columns,
  rowSelection: { enableRowSelection: true,
                  column: { position: { after: null } } },     // 放最后（绝对结束）
  expanded: { enableExpanding: true,
              column: { position: { after: 'name' } } },       // 跟在 name 列后
  rowNumber: { column: { position: { before: null }, pinned: 'end' } },  // 最前（绝对开始）+ 固定右侧
})
```

- **position 统一为对象锚点**：`{ before: string | null } | { after: string | null }`。`null` 表示表格边缘——`{ before: null }` 绝对开始、`{ after: null }` 绝对结束；字符串列 id 表示相对锚点——`{ before: 'name' }` 插到该列之前、`{ after: 'name' }` 插到该列之后。动态列场景下用 `null` 锚点就能表达开始/结束，不需要知道首尾列 id。
- **默认**：不传 `position` = `{ before: null }`（最前）。三个特殊列都不传时**默认顺序：expand → selection → rowNumber**（从左到右，均在业务列之前）；实现上按 rowNumber → selection → expand 的顺序插入，因每次插到最前，先插的被后插的挤到右侧。锚点列 id 不存在时回退 `{ before: null }` 并 dev warn。
- **其余可配**：`pinned?: 'start' | 'end'`（参与 columnPinning 初始 state，sticky 联动）、`width`。
- **触发**：selection/expander 随对应 feature 启用自动插入，配置放各自组里（`rowSelection.column` / `expanded.column`）；`rowNumber` 不传 `{ column }` 就不插（不是所有表都要序号）。rowNumber 没有 TanStack feature/options，是 useTable 里唯一的自有 option——但对外形状与其他组保持同构（都有 `.column`），文档如实标注这个例外。
- **退出与内容定制**：`column: false` 关掉自动插入，回退工厂列路径（`createSelectionColumn` / `createExpandColumn` / `createRowNumberColumn`）；自定义表头、radio、展开图标替换等内容定制也走工厂列。自动插入只管"有没有、放哪里、多宽"，内容定制归工厂列。
- **防重复**：columns 里已有同 id 特殊列（固定 id `selection` / `expander` / `rowNumber`）时跳过插入并 dev warn；用户列撞名以用户列为准。
- **与列序/DnD 的关系**：插入只发生在初始 columns 变换；之后列序一律走 columnOrder state / `setColumnOrder`（含 columnDrag），`position` 配置不影响拖拽结果。

**默认形态（服务端默认，manual\* 内置 true）：** 现实业务表格以服务端数据处理为主，纯前端全量处理是少数。封装把 `manualSorting`/`manualFiltering`/`manualPagination`/`manualGrouping`/`manualExpanding` 内置默认 `true`——`useTable({ data, columns })` 开箱即服务端表格（UI 与状态就绪，各组接 `onXxxChange`/`rowCount` 查后端）；要纯前端处理就在对应组写 `manualXxx: false`。**不发明任何模式开关**——模式语义就是 TanStack 原生 `manual*`，唯一改动是默认值从官方的 false 调成 true，其余零翻译。row models 仍全量预绑：manual 模式下官方机制自动短路（Row Models Guide："If in any case the respective feature is disabled or turned off with a 'manual*' table option, the getPre*RowModel will be used instead in that step of the process"），不白算、也不会本地错排。

```ts
// primitive/table/use-table.ts（UI 层 re-export，hook 允许 re-export）
import {
  useTable as useTanstackTable, tableFeatures,
  rowSortingFeature, columnFilteringFeature, rowPaginationFeature,
  rowSelectionFeature, rowExpandingFeature, columnGroupingFeature,
  rowAggregationFeature, columnOrderingFeature, columnPinningFeature,
  rowPinningFeature, columnVisibilityFeature, columnSizingFeature,
  columnResizingFeature, cellSpanningFeature,
  globalFilteringFeature, columnFacetingFeature, cellSelectionFeature,
  createSortedRowModel, createFilteredRowModel, createPaginatedRowModel,
  createGroupedRowModel, createExpandedRowModel,
  sortFn_alphanumeric, sortFn_text,
  filterFn_includesString, filterFn_equalsString,
} from '@tanstack/react-table'

// 默认集合导出为普通对象（不是 tableFeatures 结果）——官方 stockFeatures 同款形态，
// 可整体展开回 tableFeatures()，也支持解构剔除单个 feature（见层级 3）
export const defaultFeatureSet = {
  // 全量 feature 预绑（19 个全进默认，后续用到任何能力不用改这里）
  rowSortingFeature,
  columnFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowExpandingFeature,                 // 树形/展开
  columnGroupingFeature,
  rowAggregationFeature,               // 分组聚合值跟着 grouping 走
  columnOrderingFeature,
  columnPinningFeature,
  rowPinningFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  cellSpanningFeature,                 // 合并单元格
  globalFilteringFeature,              // 全局筛选（toolbar 搜索框）
  columnFacetingFeature,               // 分面：选项计数/数值 min-max（筛选面板消费）
  cellSelectionFeature,                // 单元格选区（键盘/复制用户实现）
  // 客户端 row models（manual* 默认 true 时被官方机制自动短路，不白算；manualXxx: false 即生效）
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  groupedRowModel: createGroupedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  facetedRowModel: createFacetedRowModel(),          // 分面派生模型，配 columnFacetingFeature
  facetedUniqueValues: createFacetedUniqueValues(),  // facetedRowModel 需配 filteredRowModel 才响应其他列筛选
  facetedMinMaxValues: createFacetedMinMaxValues(),
  sortFns: {                           // 按名注册：官方推荐写法（"Register only the functions you use"，全量展开注册表已被官方标记 deprecated）
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
  },
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
  },
  // aggregationFns 同为注册表 slot（sum/count 等），需要客户端聚合时按名注册
}

const defaultTableFeatures = tableFeatures({ ...defaultFeatureSet })

export function useTable({ features, ...options }) {
  return useTanstackTable({ features: features ?? defaultTableFeatures, ...options })
}
```

**为什么导出普通集合、它怎么定义：**

- **它没有任何手写类型**——就是一个对象字面量，键名直接用 TanStack 导出的 feature 变量名（`rowSortingFeature`…），值类型来自 TanStack 自己的导出，TS 自动推断出精确形状，`typeof defaultFeatureSet` 就是集合类型。不需要也不应该再造一个"Set 接口"。
- **键名即 `tableFeatures()` 的 slot 名**，所以 `{ ...defaultFeatureSet }` 展开回 `tableFeatures()` 时，键、类型、依赖校验自动对齐——官方 `stockFeatures` 被消费的方式就是这条路径（`tableFeatures({ ...stockFeatures })`），我们是同构做法。
- **为什么不导出 `tableFeatures()` 结果而要导出普通集合**：官方没文档保证 `tableFeatures()` 的返回值可以再喂回 `tableFeatures()`（custom-features 指南没有任何组合/剔除 story）；普通集合是官方唯一明说的可展开形态。且集合里还有 row models 和函数注册表两个维度，用户加减这两个维度同样需要它。
- **单一事实源**：内部默认 `tableFeatures({ ...defaultFeatureSet })` 和导出的集合是同一份对象，不存在"导出的 set"与"内部预绑"两处定义漂移。

**裁剪规则（层级 3 去掉一个 feature 时连带什么）：** feature 与派生 slot 有依赖关系，剔除时要把依赖它的 slot 一起解构掉，否则 `tableFeatures()` 的校验会在编译期点名报错（官方行为：Missing prerequisites produce a type error that names the required feature）——所以删漏了不用怕，TS 会拦住。连带关系全部在 `defaultFeatureSet` 内（row models、分面工厂、函数注册表都在默认集合里）。常见连带：

- 去 `rowSortingFeature` → 连带 `sortedRowModel`
- 去 `columnFilteringFeature` → 连带 `filteredRowModel`、`facetedRowModel`/`facetedUniqueValues`/`facetedMinMaxValues`、`globalFilteringFeature`（官方校验：globalFiltering 依赖 columnFiltering）
- 去 `columnGroupingFeature` → 连带 `groupedRowModel`（聚合展示随分组一起失效）
- 去 `rowExpandingFeature` → 连带 `expandedRowModel`
- 去 `columnFacetingFeature` → 只需连带三个分面工厂（columnFiltering 仍在则 filteredRowModel 留着）

反过来"加一个"永远无连带：`tableFeatures({ ...defaultFeatureSet, 自定义Feature })` 即可。

**sortFns/filterFns 是函数注册表（名字 → 函数），用户替换有三条官方路径：** 注册表的作用是让列能用字符串引用函数（`sortFn: 'alphanumeric'`）；列直接传函数则完全不需要注册（官方原话 "A function passed directly to a column option does not need to be registered by name"）。替换路径：① 列上直接传自定义函数，不碰注册表；② 起新名字挂进注册表——`sortFns: { ...defaultFeatureSet.sortFns, pinyin: sortFn_pinyin }`，列里 `sortFn: 'pinyin'`；③ 同键覆盖内置名——`{ ...defaultFeatureSet.sortFns, alphanumeric: myAlphanumeric }`，所有引用 `'alphanumeric'` 的列（含 UI 层排序按钮/筛选面板的默认引用）一处覆盖全局生效。`filterFns` 同理。

**写法核实（逐条对照官方 Features Guide / Row Models Guide / Faceting Guide）：** `defaultFeatureSet` 里的每一处注册都与官方示例一致——feature 对象直接传入 `tableFeatures()`、row model 用 `createXxxRowModel()` 工厂、函数按名注册（Row Models Guide：全量注册表 spread 已被官方标记 deprecated）、分面三工厂 `createFacetedRowModel()`/`createFacetedUniqueValues()`/`createFacetedMinMaxValues()`（Faceting Guide 原样，注意 facetedRowModel 需要配 filteredRowModel 才会响应其他列筛选）。官方 `stockFeatures` 只含 feature、不含 row models/注册表（原话 "stockFeatures also does not add client-side row models or function registries; add those separately"）——`defaultFeatureSet` 就是按这个口径组装的：features 全量 + 常用 row models/注册表另加，仍逐个 import 保持显式。`manual*` 内置 true 依赖的短路机制是官方明文行为（Row Models Guide："If in any case the respective feature is disabled or turned off with a 'manual*' table option, the getPre*RowModel will be used instead in that step of the process"）。官方唯一劝阻的是**展开完整内置函数注册表**（已 deprecated，会把该注册表全部实现打进 bundle），我们按名注册天然规避。

**与 MRT 的区别（克制的部分）：** MRT 在封装里塞了自有 options 翻译层（60+ 个非 TanStack 选项，语义、默认值、行为都被换掉）。我们不做语义翻译——options 分组只是**命名空间聚合**：组内键名就是 TanStack 原生 option 名，内部原样展开，没有映射表；唯一一处默认值改写（`manual*` false→true，见上"默认形态"）已如实标注，其余文档就是 TanStack 文档，心智只有一套。

**体积取舍（诚实写明）：** v9 全量约 25kB（v8 是 14kB）。我们全量预绑（features + 常用 row models + 按名注册表），bundle 不随用随裁——换来的是服务端/客户端模式零成本切换（`manual*` 内置 true + 官方短路机制，服务端不白算）。表格本来不是轻组件，这个取舍值得；封装不做语义翻译（MRT 有 60+ 个自有选项翻译层），**`manual*` 默认值是唯一一处改动官方默认**（false→true，如实标注）。要极致体积走层级 3（从 `defaultFeatureSet` 裁剪或从零自己挑）或完全用 TanStack 原生 useTable——这两条路始终保留。

**命名说明：** TanStack 也导出 `useTable`，重名。我们包内 `import { Table, useTable } from '@fex-design/react/ui/table'` 一致性优先；两家都用的用户 import 时 alias（如 `useTable as useTanstackTable`），与仓库 import alias 规则一致。

关键：**能力开关只在 `useTable`；`<Table>` 只收渲染配置与交互入口；不再有 `getXxxProps` 塞一切**。

### 4.2 Primitive 层 API

- **部件**（headless 拼装）：`TableRoot` / `TableHeader` / `TableHead` / `TableBody` / `TableRow` / `TableCell` / `TableCaption` / `TableFooter` / `TableViewport`。
- **工厂列**：`createSelectionColumn` / `createExpandColumn` / `createRowNumberColumn`——特殊列的**手动路径**：`column: false` 关掉自动插入，或需要自定义内容（radio、自定义展开图标等）时拼进 `columns`。
- **控件部件**：`TableColumnSortButton` / `TableColumnFilterPanel` / `TableColumnResizeHandle` / `TableColumnsPanel` / `TableColumnMenu` / `TableColumnContextMenu`。
- **交互入口**：`onRow`/`onHeaderRow`/`onCell`/`onHeaderCell`（返回原生 attrs）。
- **辅助 API**：直接暴露 TanStack 实例方法（`column.getToggleSortingHandler()` 等）与 core 辅助（`getTableRowIndentStyle`、`canReorderColumns`）。
- **布局/几何辅助**：`scroll`（x/y）、`TableVirtualBody`、`useTableScrollViewport`。

Primitive 不做开关式能力封装——它给零件和 state 接口，用户拼。

**列菜单的扩展设计（策略注册表 + 通用面板）：** 列菜单不用 `if (item === 'sort')...` 的 if-else 分发列菜单项——那种写法每加一个功能就要改分发函数。改为三层：

1. **策略** `TableColumnMenuAction = { key, render(ctx) }`：一个菜单项一条策略，自带渲染、禁用条件、点击行为；`ctx = { column, table, onAutosizeColumn, onAutosizeAll, autoSizeOptions }`。
2. **注册表** `defaultColumnMenuActions`：内置项（sort/pin/move-left/move-right/visibility/autosize/autosize-all/reset-size/reset-columns）集中登记；新增功能只加一条，分发逻辑零改动。move-left/move-right 共用工厂，只差 offset。
3. **通用内容组件** `TableColumnMenuContent`：只做"解析 key → 查注册表 → render"，无业务分发。传 `strategies={{ key: 自定义策略 }}` 可按同 key 覆盖内置项，`items` 里写自定义 key 即启用。

**面板与触发器解耦**：`TableColumnMenuContent` 只产出菜单项，不绑定触发方式；底层 `DropdownRoot` 与 `ContextMenuRoot` 提供同一套 MenuContext/PopoverContext，所以同一份内容两处都能渲染：

- `TableColumnMenu`（Dropdown）：任意按钮/图标点击触发，`popoverProps.trigger` 可切 click/hover/focus/context-menu，`children` 传自定义触发元素。
- `TableColumnContextMenu`（右键快捷封装）：整块 th 或自定义触发区右键打开，保留 Shift+F10/ContextMenu 键；旧 API（`trigger` 为 ReactNode 或渲染函数）保持兼容。

菜单项内容在两者间共用同一份策略注册表，新增一个功能或换一种触发方式互不牵连。

### 4.3 UI 层 API（`TableProps`）

**原则：`<Table>` 上禁止出现与 `useTable` 重复的能力开关。** 能力有无由 `useTable` 的 TanStack 原生 options/features 决定；Table 读实例自动适配 UI。没有 `rowSelection`/`enableSorting`/`columnPinning` 这类 prop——selection/expand/行号列默认自动插入（`column: false` 可关掉改走工厂列），状态类开关是 TanStack options，组件再传一遍是双重声明。

```
# 实例（唯一来源）
table: ReactTable

# 纯渲染配置（只决定"呈现"，不声明"能力"）
pagination?: PaginationRenderConfig    // 分页器呈现：pageSizeOptions/showSizeChanger/showQuickJumper/showTotal；
                                       //   有 pagination state 才渲染分页器
virtual?: boolean | VirtualConfig      // 渲染策略（虚拟滚动；行轴默认，columns 开列虚拟）
contextMenu?: ContextMenuConfig        // 列右键菜单（开启才给 th 绑 context-menu）
columnDrag?: true | ColumnDragConfig   // 列拖拽（生命周期回调，DOM 接线内部消化）
rowDrag?: true | RowDragConfig         // 行拖拽（onDragEnd 提交 nextRows）

# 交互入口（antd 风格，返回 native attrs）
onRow?: (row, index) => attrs | undefined
onHeaderRow?: (headerGroup, index) => attrs | undefined
onCell?: (cell) => tdAttrs | undefined
onHeaderCell?: (header) => thAttrs | undefined

# 外观
border / striped / density / sticky / hoverable / loading / empty
scroll?: { x?, y? }
classNames / styles                    // 结构化样式，每处 className 配 style

# 滚动与命令式（8 库共识：ref 是句柄对象，不是裸 DOM）
ref?: Ref<TableHandle>                 // scrollTo/clearSelection/clearSort/clearFilter
onScroll?: (position: { top: number; left: number; max: number }) => void
// max = 可滚动最大距离（scrollHeight - clientHeight）；触底判断：max - top < 余量

interface TableHandle {
  scrollTo(options: { top?: number; left?: number }): void
  clearSelection(): void
  clearSort(): void
  clearFilter(): void
}

interface VirtualConfig {
  overscan?: number                            // 行虚拟过扫描行数
  columns?: boolean | { overscan?: number }    // 列虚拟：需列宽确定 + 横向滚动（scroll.x）
}
```

Table 的自动适配规则：`table.getState()` 里有什么，就渲染什么——

- sorting state + sorting feature → 表头渲染排序按钮
- pagination state → 渲染分页器（呈现细节由 `pagination` 渲染配置控制）
- columns 里有 `createSelectionColumn` 产出的列 → 渲染 checkbox/radio（类型由工厂列决定）
- 有 columnPinning state → 渲染 sticky 偏移
- 有 grouping state → 渲染分组行与聚合单元格

这正是 `tableFeatures()` 静态声明的好处：能力在类型上就确定，不存在的 feature 对应 UI 直接不出现，不需要开关去关它。

变更要点（相对现状）：

- 删：`TableProps` 上全部能力开关（`rowSelection`/`rowNumber`/`pagination` 开关语义/`expandable`/`grouping`/`enableSorting`/`enableColumnFilter`/`globalFilter`/`columnPinning`/`rowPinning`/`enableColumnOrdering`/`enableColumnResizing`/`columnVisibility`）——能力声明归 `useTable`（TanStack 原生 options + 工厂列），组件重复声明没有意义。
- 删：`scrollRef`（并入 `ref` 句柄）、`onScrollChange`→`onScroll`、`getRowProps/getCellProps/getHeaderProps`→`onRow/onCell/onHeaderCell`、`getCellSpan/getHeaderSpan`→列 `meta.span`+`onCell`、`wrapHeader`→`contextMenu`。
- 删：`useTableColumnDnd`/`useTableRowDnd`（零调用死代码），拖拽归 `columnDrag`/`rowDrag`。
- 列宽/固定/合并单元格回到**列定义**的静态配置（antd 风格，8 库中 4:1 的主流），不是 Table 顶层回调。

### 4.4 列定义（`ColumnDef.meta` 扩展）

```ts
interface FexColumnMeta {
  label?: string                       // 列面板/筛选显示名
  span?: { colSpan?: number; rowSpan?: number }  // 合并单元格静态配置
  align?: 'start' | 'center' | 'end'
  ellipsis?: boolean
  // filterVariant / aggregationFn 等仍走 TanStack 原生列选项
}
```



### 4.5 拖拽详细设计（`rowDrag` / `columnDrag`）

**命名依据：** 不用 `dnd`（没有任何主流库把 prop 叫这个）、也不用 `onXxxHandler`（`on*` 前缀约定俗成指事件回调，不是配置对象；仓库同类配置全用名词：`pagination`/`virtual`/`contextMenu`）。MRT 叫 `enableRowOrdering` + `muiRowDragHandleProps`，AG Grid 列定义叫 `rowDrag`，PrimeVue 叫 `reorderableColumns`——`rowDrag`/`columnDrag` 是名词配置，和仓库风格一致。

**职责划分（为什么拖拽在 `<Table>` 上而不在 `useTable` 里）：** 拖拽不是 TanStack feature——它是 DOM 手势接线 + 视觉预览 + 浮层，属于渲染层的事。但**提交结果**各归各的事实源：列序提交走 `table.setColumnOrder()`（TanStack state，用户在 useTable 里受控），行序提交走 `rowDrag.onDragEnd` 回调（data 是用户的）。

**预览策略（消除时序依赖的关键）：** 拖拽中**不重排 DOM、不写 state**——视觉换位全部用 CSS transform（core sortable controller 已实现）。所以不存在「previewItems 要喂回 useTable state」的循环依赖：controller 的 items 每次 render 同步即可。

**事件是完整生命周期，不是单个 `onChange`：**

```ts
// ── 配置类型 ──
interface TableProps {
  rowDrag?: true | RowDragConfig        // 传 true 或配置对象即开启（同 virtual/contextMenu 风格）
  columnDrag?: true | ColumnDragConfig
}

/** 拖拽生命周期（四段，贯穿 start→over→end/cancel） */
interface DragLifecycle {
  onDragStart?: (ctx: { activeId: string; activeIds: string[] }) => void
  //                                            列组拖拽时 activeIds = 组内全部叶子列 id
  onDragOver?: (ctx: { activeId: string; overId: string }) => void
  //            预览落点变化时触发（纯通知，视觉预览已由内部完成）
  onDragEnd?: (info: DragEndInfo) => void
  //            松手提交后触发。行拖拽时 info 含 nextRows/nextIds，即提交回调
  onDragCancel?: (ctx: { activeId: string; reason: 'escape' | 'pointercancel' | 'programmatic' }) => void
}

interface ColumnDragConfig extends DragLifecycle {
  activation?: 'item' | 'handle' | ('item' | 'handle')[]   // 默认 ['item']；'handle' = 只有把手内按下才起拖（见下方「把手从哪来」）
  canDrop?: (ctx: { activeIds: string[]; overId: string }) => boolean
  overlay?: (ctx: { activeIds: string[] }) => ReactNode   // 默认浮层 = 表头副本
}

interface RowDragConfig extends DragLifecycle {
  activation?: 'item' | 'handle' | ('item' | 'handle')[]   // 默认 ['item']；'handle' = 只有把手内按下才起拖
  canDrop?: (ctx: { activeId: string; overId: string }) => boolean
  overlay?: (ctx: { activeId: string }) => ReactNode      // 默认浮层 = 行单元格副本
  onDragEnd: (info: RowDragEndInfo) => void               // 必填：这是行序的提交回调
}

interface RowDragEndInfo<TData> {
  activeId: string
  overId: string
  nextIds: string[]     // 可见行的新全序
  nextRows: TData[]     // Table 按 getRowId/getSubRows 映射回原 data 结构（含树），直接 setData
}

interface ColumnDragEndInfo {
  activeId: string
  overId: string
  nextOrder: string[]   // 新叶子列序（提交已内部走 setColumnOrder，此值供分析/联动）
}
```

**把手从哪来（`activation: 'handle'` 时的自定义把手）：** 底层 sortable 已完整支持，用户零注册。core 的 `isSortableActivationAllowed` 在 `activation=['handle']` 时调 `isHandleTarget`，后者按两条路判定命中：① `registerHandle` 注册表（`getHandleProps` 绑定）；② **`target.closest('[data-sortable-handle]')` 兜底**——即任何带 `data-sortable-handle` 属性的 DOM 元素，只要它在对应 item 子树内（行把手在某行的 td 内、列把手在某列 th 内），pointerdown 冒泡到 item 时就被认出。所以用户自定义把手有两种写法，都不用碰 Table 内部接线：

```tsx
// 写法 A（推荐）：用 sortable 导出的 SortableHandle，它就是一个带 data-sortable-handle 的按钮，位置/样式全可覆盖
import { SortableHandle } from '@fex-design/react/primitive/sortable'
const columns: ColumnDef<Row>[] = [
  {
    id: 'drag', header: '',
    cell: () => <SortableHandle aria-label="拖动调整顺序"><GripIcon /></SortableHandle>,
  },
  // ...业务列
]
<Table table={table} rowDrag={{ activation: 'handle', onDragEnd: ({ nextRows }) => setData(nextRows) }} />

// 写法 B：自己的任意元素，手动加 data-sortable-handle 属性即可（等价，零依赖）
cell: () => <span data-sortable-handle className="my-grip">⋮⋮</span>
```

- **把手必须在 item 子树内**（行把手在该行某个 td、列把手在该列 th）：起拖靠 pointerdown 冒泡，Table 内部把 onPointerDown 挂在 tr/th 上，把手只是冒泡源。
- **把手在 item 之外**（portal 到工具栏等）才需要注册：Table 内部用 `useSortable().getHandleProps(id)`，但这是渲染层内部能力，用户侧把手一律建议放表格内——不支持用户传外部把手节点，避免暴露 props 逃生舱。
- **与整行拖共存**：`activation` 是"允许起拖的区域集合"（底层类型 `('item'|'handle')[]`），写 `['item', 'handle']` 时整行和把手都能拖；只写 `['handle']` 时其他位置一律不响应（表头点击排序、树形行点击展开不会被误触发）。

**activation 的作用域修正（重要）：** 底层 controller 的 `activation` 是 **controller 全局** option（`create-sortable-controller.ts` 里 `startPointerDrag` 读 `options.activation`），而一个 controller 可管多个容器（columns/rows）。若按原设计"每 Table 一个 controller 管两个容器"，则 columnDrag 想整表头拖、rowDrag 只想把手拖时会互相冲突。因此实现改为 **columnDrag / rowDrag 各建一个 controller**（各管自己的容器、各自的 activation）：

```ts
useTableDrag(table, rowDrag, columnDrag):
  columnController = columnDrag ? createSortableController({ activation: columnDrag.activation, ... }) : null
  rowController    = rowDrag    ? createSortableController({ activation: rowDrag.activation, ... }) : null
  # 两个 controller 各自同步 items / 透传生命周期 / DOM 接线，互不干扰
```

**用户侧接入（三个场景，零 DOM 接线）：**

```tsx
// ── 场景 1：列拖拽 ──
const [columnOrder, setColumnOrder] = useState<string[]>([])
const table = useTable({
  features: tableFeatures({ rowSortingFeature, columnOrderingFeature }),
  columns, data,
  columnOrder: { state: columnOrder, onColumnOrderChange: setColumnOrder },
  // 受控 state 切片和回调都收在 columnOrder 组里；非受控省略，TanStack 自管
})
<Table table={table} columnDrag />     // 提交内部走 setColumnOrder，用户无感

// ── 场景 2：行拖拽（含树形）──
const [data, setData] = useState(treeData)
const table = useTable({
  features: tableFeatures({ rowExpandingFeature }),
  columns, data,
  getRowId: (r) => r.id,
  getSubRows: (r) => r.children,
})
<Table
  table={table}
  rowDrag={{ onDragEnd: ({ nextRows }) => setData(nextRows) }}
/>

// ── 场景 3：分组列拖拽 + 约束 + 生命周期 + 自定义浮层 ──
<Table
  table={table}
  columnDrag={{
    onDragStart: ({ activeIds }) => track(activeIds),
    onDragOver: ({ overId }) => highlight(overId),
    canDrop: ({ activeIds, overId }) => !activeIds.some((id) => pinnedIds.has(id)),
    overlay: ({ activeIds }) => <MyGhost columnIds={activeIds} />,
    onDragEnd: ({ nextOrder }) => persist(nextOrder),
    onDragCancel: ({ reason }) => cleanup(),
  }}
/>
```

**内部实现（Table 渲染层，用户不可见）：**

```ts
// 每次 <Table> render 时执行
useTableDrag(table, rowDrag, columnDrag):
  if (!rowDrag && !columnDrag) return null

  # 1. 列/行各一个 controller（activation 是 controller 全局 option，必须分开才能各用各的激活方式）
  columnController = columnDrag ? createSortableController({
    items: { columns: leafColumnIds },   # 叶子列 id 全序（含组展开后的顺序）
    activation: columnDrag.activation,   # 'item' | 'handle' | ['item','handle']
  }) : null
  rowController = rowDrag ? createSortableController({
    items: { rows: visibleRowIds },      # 当前可见行 id 全序（跟随筛选/分页/展开）
    activation: rowDrag.activation,
  }) : null

  # 2. 每次 render 同步 items —— 列序、数据、筛选变化时各自跟随
  columnController?.setItems({ columns: ... })
  rowController?.setItems({ rows: ... })

  # 3. 生命周期透传（各 controller 事件 → 对应用户回调）
  columnController?.onDragStart(({ active }) => columnDrag.onDragStart?.(...))
  columnController?.onDragOver(({ over }) => columnDrag.onDragOver?.(...))
  columnController?.onDrop(({ containers, active, over }) => {
    table.setColumnOrder(containers.columns)       # TanStack 单一事实源
    columnDrag.onDragEnd?.({ activeId, overId, nextOrder: containers.columns })
  })
  columnController?.onCancel(({ active, reason }) => columnDrag.onDragCancel?.(...))
  rowController?.onDragStart(({ active }) => rowDrag.onDragStart?.(...))
  rowController?.onDragOver(({ over }) => rowDrag.onDragOver?.(...))
  rowController?.onDrop(({ containers, active, over }) => {
    nextRows = reorderData(table.options.data, containers.rows, getRowId, getSubRows)
    rowDrag.onDragEnd({ activeId, overId, nextIds: containers.rows, nextRows })
  })
  rowController?.onCancel(({ active, reason }) => rowDrag.onDragCancel?.(...))

  # 4. DOM 接线（渲染层内部调用）
  headerBind(column):        # th：可拖时挂 ref / data-column-id / 拖拽中 motionStyle
  cellBind(cell):            # td：整列预览的关键——每行对应 td 挂同一 motionStyle(columnId)
  rowBind(row):              # tr：ref / data-row-id / motionStyle(rowId)

  # 5. 浮层：activeId 存在时内部渲染 SortableOverlay
  #    默认 ghost 复用 Table 自己的渲染结果（表头副本 / 行副本），overlay 配置可替换

  # 6. 与用户交互入口合并：
  #    th/td/tr 最终 props = 内部接线(ref/data-*/拖拽 style) ⊕ 用户 onRow/onCell 返回 attrs
  #    拖拽中 style 内部优先；事件全部保留（用户 onClick 照常触发）
```

**组拖拽的翻译规则：** 组头注册为复合 item（groupHeaderId → 组内叶子列 id 列表）；`canDrop`/`overlay` 的 `activeIds` 就是这组叶子 id；提交时把组的移动翻译成叶子序移动，再走 `table.setColumnOrder`。Table 从 columns 结构自己推导组关系，用户不用声明。

**与 MRT 的对照（MRT 的事实）：** MRT 用 `enableRowOrdering`/`enableColumnDragging` 开关 + 把 dnd-kit 的 `onDragEnd` 挂在 `muiRowDragHandleProps` 上 + `onDraggingRowChange`/`onHoveredRowChange` 状态回调。它的官方示例在 `onDragEnd` 里读 `table.getState()` 的 `draggingRow`/`hoveredRow` 再 `data.splice`——闭包陷阱、无取消分支、生命周期事件不完整。本设计：生命周期四段齐备，提交信息（`nextRows`/`nextOrder`）直接随 `onDragEnd` 给出，用户不用自己从 state 里拼。

**与旧设计的对照：**

| 旧（现状） | 新（本设计） |
| --- | --- |
| 示例手拼裸 `useSortable` + `getItemProps`/`getMotionStyle`/`registerMotionTarget`/`data-*` | 全部内部接线，用户只写 `columnDrag` / `rowDrag` |
| `previewItems` 喂回 `useTable` state 求「拖拽中重排 DOM」 | 拖拽中 CSS transform 预览，松手才提交；循环依赖不存在 |
| `useTableColumnDnd`/`useTableRowDnd` 死代码 hook | 删除 |
| `getHeaderProps`/`getCellProps`/`getRowProps` 承载拖拽接线 | 删除；交互入口只留 `onRow`/`onCell` 给用户业务事件 |
| 组拖拽/树形重排逻辑写在示例里 | 组翻译、树形 `nextRows` 映射都在内部 |

### 4.6 现有 `table-dnd.tsx` 的归属判断（本轮暂不删，先定归属）

现状核对：`primitive/table/table-dnd.tsx` 混着三类东西，且经 `primitive/table/index.ts` 与 `ui/table/index.tsx` 全部公开导出。逐个判定归属如下（**本轮只写判断，不改代码**）：

| 符号 | 真实调用情况 | 归属判断 |
| --- | --- | --- |
| `canReorderColumns`（内部调 `canReorderColumnIds`） | `table-column-menu-actions.tsx:152,155` 列菜单"左移/右移"真实调用（传默认零限制 policy），另被 `column-dnd` 示例调用 | **先保留在组件层**——列菜单当前硬依赖，删除会崩；但它本质是"用户按需加约束"的工具而非组件必备能力，**待 `columnDrag` 落地时迁移到示例**（见下方迁移计划） |
| `canReorderRows` | 只有 `row-dnd` 示例调用，组件层零调用 | **示例业务**：新设计里用户自写 `canDrop`，约束求值留在示例文件，组件层不再导出 |
| `TableColumnDndMeta` / `TableColumnZone` / `TableCrossZoneMode` / `TableColumnDndPolicy` | 纯类型，服务于上面两个列约束函数与示例 | 随 `canReorderColumns` 一起保留，迁移时一起搬到示例共享工具 |
| `TableRowDndMeta` / `TableRowZone` / `TableRowOrderPolicy` | 纯类型，只被 `canReorderRows` 与示例使用 | 随 `canReorderRows` 归示例，组件层不再导出 |
| `TableColumnDndPolicy`（`crossZoneMode`/`allowPinnedCrossing`/`allowGroupSplitting`/`sourceOrder`） | 只被 `canReorderXxx` 与两个死 hook 消费 | **概念降级**：`crossZoneMode` 与 sortable 内核的 `reorderMode` 是同一个东西，不该在表格层再包一层；`allowXxx` 三个开关是示例里用来演示"用户按需加约束"的 checkbox 状态，属于**示例业务**，不是组件 API。策略对象保留为纯函数的可选参数即可，不再作为 `<Table>` 的公开配置项 |
| `useTableColumnDnd` / `useTableRowDnd` | 全仓零调用（只有两个 `index` 的 re-export） | **旧设计的接线 hook**，职责已被本设计的 `useTableDrag`（`<Table columnDrag`/`rowDrag` 内部）完整取代。用户要求本轮不删，则标记为 `@deprecated` 并停止对外导出；真正落地时删除。绝不作为新设计的用户入口推荐 |
| `TableColumnDndOptions` / `TableRowDndOptions` / `TableRowDndPolicy` | 只服务于上面两个 hook | 同上，随 hook 一起退场，不进新 API |

一句话结论：**纯约束函数与它的输入类型是有价值的公共能力，留下；policy 配置对象降级为示例业务；两个接线 hook 和它们的 options 是旧设计残留，待删**。这也回应了"我以为这些是示例的不是组件的"——判断成立：`allowXxx` 那组开关本来就是示例 checkbox 的状态，被不小心抬到了组件公开 API。

**`canReorderColumns` 的处置决定（用户拍板，2026-12-16）：先保留在组件层，迁移时机再下沉到示例。**

- 现状：列菜单的"左移/右移"策略（`table-column-menu-actions.tsx:152,155`）硬依赖它，本轮**不删、不搬**，公开入口保持。
- 未来迁移：等 `<Table columnDrag>` 真正落地、`canDrop` 能覆盖这类约束校验时，把 `canReorderColumns` 及其依赖的纯函数/类型一并移到示例工具（如 `examples/_table-dnd-constraints.ts`），组件入口停止导出。届时列菜单的上下移也改用内部 `canDrop`，不再公开。
- 关于"提取到另外的 helper"：函数本身是纯的、可以提取；但**现在留在 `table-dnd.tsx` 内是刻意的**——它与两个待删 hook 共用一个文件，等那两个 hook 删除时整文件自然瘦身，不必为它单独建 helper 再二次搬迁。若一定要提前提取，放 `helpers/table-dnd-constraints.ts`，公开入口不变。

### 4.7 跨表拖拽 = sortable 的多容器拖拽（同机制，不是新能力）

**判断成立**：用户指出"跨表拖拽就是 sortable 里的跨区拖拽"，与内核事实一致。核对 `@fex-design/core/src/sortable`：`items` 支持数组与 `Record<containerId, string[]>` 两种形态，`moveSortableItem` 跨容器做 splice 移出/插入，`SortableRegion` 提供额外容器，`examples/multi-container.tsx`（待办 ↔ 已完成）已验证跨容器拖拽。跨表拖拽不需要新的拖拽算法，只是把"区域"换成"表"。

**唯一的架构增量是拖拽作用域要能跨 `<Table>` 实例共享**：本设计 4.5 里 `useTableDrag` 是"每张表各建一个 controller"，作用域被 `<Table>` 边界封死。跨表拖拽要求两个表把各自的行容器注册到**同一个** sortable controller（containerId 用表 id，`items` 用 `{ tableA: [...ids], tableB: [...ids] }`），`onChange` 拿到的是完整 record（`{ tableA, tableB }`），再由用户把两数组分别写回两个数据源。

```ts
// 跨表拖拽的接线模型（不是新 API，是现有多容器能力换 containerId 语义）
items = { boardA: rowIdsOfA, boardB: rowIdsOfB }       // 一个 controller 管两个表
onChange = ({ boardA, boardB }) => {
  setRowsA(reorderBy(boardA, rowsA))                   // 行在哪个数组里就属于哪张表
  setRowsB(reorderBy(boardB, rowsB))
}
// onDragEnd 的 nextRows/nextIds 仍按表给出，跨表时 payload 需带 fromTable/toTable
```

**对 `<Table rowDrag>` 的影响**：需要把 4.5 的"每表一个 controller"升级为"可注入的拖拽作用域"——用 `DragScope` provider 包住两张表（或 `rowDrag={{ group: 'board' }}` 让同 group 的表共享 controller），并把 `RowDragEndInfo` 扩展出 `fromTable`/`toTable`。这是渲染层的小增量，core 零改动。**示例形态**：新增 `cross-table-row-dnd`，primitive/UI 各一份，放在"辅助示例"分类（与 `remote-data` 同级），演示两表互拖 + 落点重排。

---

## 第五部分：跨框架契约（五框架一致）

| 层        | React                        | Vue                    | Solid      | Svelte           | Angular                      |
| -------- | ---------------------------- | ---------------------- | ---------- | ---------------- | ---------------------------- |
| 实例       | `useTable` hook              | `useTable` composable  | `useTable` | `useTable` runes | `table` signal               |
| 部件       | JSX                          | SFC template           | JSX        | Svelte           | standalone template          |
| 交互入口     | `onRow` 返回 attrs             | 同名 prop 返回 attrs       | 同          | 同                | 同                            |
| 受控 state | `state` + `onXxxChange`      | `v-model:xxx` 或同       | signal     | bindable         | signal + output              |
| 命令式句柄    | `ref: Ref<TableHandle>`      | template ref 暴露 handle | ref        | bind:this        | ViewChild（`TableHandle` 同接口） |
| 逻辑/几何    | 全部在 `@fex-design/core`（框架无关） | 同                      | 同          | 同                | 同                            |

硬约束：

- 契约层禁止 `ReactElement`/`cloneElement`/`ReactNode` 包装函数；浮层/菜单由各框架适配层渲染。
- DnD/表格几何（sticky 偏移、合并 span、虚拟窗口）在 core。
- `enable*` 开关、state 语义、默认值、事件参数五框架完全一致。

---

## 第六部分：验证与迁移

### 验证清单

- 每个 feature：客户端模式 + 服务端模式各一个示例，UI 与 Primitive 各一份。
- 虚拟滚动行/列两轴（`virtual` / `virtual={{ columns: true }}`）、远程数据（`remote-data`）、滚动加载更多（`scroll-load`）示例在 UI 与 Primitive 各一份。
- 五框架同场景 Demo 逐项对齐（id/顺序/文案/数据/交互/状态）。
- 交互入口：`onRow/onCell` 的合并顺序（内部接线先、用户后、可覆盖）五框架一致。
- 类型：`tableFeatures` 依赖校验生效；省略 feature 时对应 API 不出现在类型上。

### 迁移策略

1. 先定稿本设计 → 改 core 类型与 `TableProps` → 改 Primitive → 改 UI → 改示例 → 改 API JSON/manifest → 重生成源码产物。
2. 逐能力迁移，每完成一类跑一次类型检查与浏览器验收，不攒大爆炸。
3. 旧 prop 不保留兼容别名（项目处于内部迭代期），一次性切换并更新所有示例。

### 示例映射（现有 → 新）

- `selection`/`row-number`/`sorting`/`filtering`/`pagination`/`expansion`/`tree`/`grouping`/`sizing`/`summary` → 内置开关示例
- `column-pinning`/`row-pinning`/`visibility`/`ordering` → 内置配置示例
- `merged-cells`/`nested-table` → `meta.span` + `onCell`
- `column-dnd`/`group-dnd`/`row-dnd` → `columnDrag`/`rowDrag`（生命周期回调式）
- `column-context-menu` → `contextMenu`
- `server-interaction` → `remote-data`（远程数据：`manual*` 模式 + 状态回调触发请求 + `rowCount`）
- `virtual`/`scroll-to` → `virtual`（行虚拟）+ `onScroll`
- 新增 `virtual-columns` → 列虚拟：`virtual={{ columns: true }}`（列宽确定 + 横向滚动）
- 新增 `scroll-load` → 滚动加载更多：`onScroll` 触底追加数据（无限滚动）
- `cell-editing`/`row-editing` → 外置辅助示例（onCell 挂编辑器）
- 保留 UI 独有 `semantic-styles`（唯一允许 UI 独有的示例）
- 补 `column-menu` 到 UI（现仅 primitive 有，属 UI 漏例，不是 primitive 独有）
- 补 `global-filter` / `facet` / `cell-selection` → 三个都在 `defaultFeatureSet` 里却没有示例，必须补（primitive/UI 各一份，见下"默认 feature 覆盖核对"）
- 新增 `cross-table-row-dnd` → 跨表行拖拽（见 4.7，复用 sortable 多容器，primitive/UI 各一份）

### 现有示例清单（核对于本轮）

两层各有 37 个正式示例（`_`-前缀是共享的示例工具/数据文件，不计入），数量相同但集合**不完全一致**：

- `semantic-styles` 仅 UI 有 —— 这是**唯一允许 UI 独有**的示例（结构化样式，Primitive 无对应概念）。
- `column-menu` 仅 primitive 有 —— 这是 **UI 漏例**，不是 primitive 独有特性；按"除结构化样式外两层都要有"的规则，UI 必须补齐。

| 分类 | 示例（primitive 与 UI 同名，除标注外各一份） |
| --- | --- |
| 基础呈现 | `basic`、`appearance`、`presentation`、`border-striped`、`density`、`ellipsis`、`css-variables`、`sticky` |
| 数据能力 | `sorting`、`filtering`、`pagination`、`expansion`、`row-number`、`selection`、`grouping`、`tree`、`summary`、`sizing`、`visibility`、`ordering` |
| 固定列 | `column-pinning`、`column-pinning-grouped`、`row-pinning` |
| 拖拽 | `column-dnd`、`row-dnd`、`group-dnd` |
| 菜单 | `column-menu`（现仅 primitive，UI 待补）、`column-context-menu` |
| 编辑 | `cell-editing`、`row-editing`、`nested-table`、`merged-cells` |
| 滚动 / 虚拟 | `scroll`、`scroll-to`、`virtual` |
| 服务端 / 样式 | `server-interaction`、`semantic-styles`（仅 UI，允许） |

### 默认 feature 覆盖核对（有 feature 就必须有示例）

规则：`defaultFeatureSet` 里的**每一个 feature** 都要有对应示例，primitive/UI 各一份。逐项核对 17 个 feature：

| feature | 对应示例 | 状态 |
| --- | --- | --- |
| `rowSortingFeature` | `sorting` | 有 |
| `columnFilteringFeature` | `filtering` | 有 |
| `rowPaginationFeature` | `pagination` | 有 |
| `rowSelectionFeature` | `selection` | 有 |
| `rowExpandingFeature` | `expansion` | 有 |
| `columnGroupingFeature` | `grouping` | 有 |
| `rowAggregationFeature` | `grouping`（内含聚合） | 有 |
| `columnOrderingFeature` | `ordering` / `column-dnd` | 有 |
| `columnPinningFeature` | `column-pinning` / `column-pinning-grouped` | 有 |
| `rowPinningFeature` | `row-pinning` | 有 |
| `columnVisibilityFeature` | `visibility` | 有 |
| `columnSizingFeature` | `sizing` | 有 |
| `columnResizingFeature` | `sizing`（内含拖动调宽） | 有 |
| `cellSpanningFeature` | `merged-cells` | 有 |
| **`globalFilteringFeature`** | **`global-filter`** | **缺 —— 必须补** |
| **`columnFacetingFeature`** | **`facet`** | **缺 —— 必须补** |
| **`cellSelectionFeature`** | **`cell-selection`** | **缺 —— 必须补** |

**待补示例清单（与 4.7、示例映射对照）：**

| 缺口 | 原因 | 归属 |
| --- | --- | --- |
| `global-filter` | `globalFilteringFeature` 在默认集合却无示例 | 数据能力，primitive/UI 各一份 |
| `facet` | `columnFacetingFeature`（含 `facetedUniqueValues`/`facetedMinMaxValues`）在默认集合却无示例 | 数据能力，primitive/UI 各一份 |
| `cell-selection` | `cellSelectionFeature` 在默认集合却无示例 | 数据能力，primitive/UI 各一份 |
| `column-menu` | UI 层漏例（primitive 已有） | 菜单，补 UI 一份 |
| `cross-table-row-dnd`（4.7） | 跨表拖拽新场景 | 辅助示例，待共享拖拽作用域落地后 primitive/UI 各一份 |
| `remote-data` | `server-interaction` 重命名，非新增 | 随迁移改名 |
| `virtual-columns` | 列虚拟，验证清单已列 | 与行虚拟成对 |
| `scroll-load` | 滚动加载更多，验证清单已列 | `onScroll` 触底追加 |

> 结论：数量虽同为 37，但有三类实质缺口——① 默认 feature 里 3 个无示例（global-filter/facet/cell-selection）；② UI 漏了 column-menu；③ 4.7 跨表拖拽及验证清单已规划的新场景。是否需要补充由人工决定。

### 示例双模式规范（客户端 / 服务端 Radio）

落地验证清单的"每个 feature 客户端模式 + 服务端模式各一个示例"：**凡有客户端形态的示例，必须同时能演示服务端形态**。不复制成两个示例文件——同一个示例顶部放一个 `Radio`（客户端 / 服务端），Radio 只改变"数据从哪来、计算在哪做、state 回不回写"，列定义、表头控件、渲染全部共用一份。

**两类能力的分叉点不同，不要混为一谈：**

| 类型 | feature | Radio=客户端 | Radio=服务端 |
| --- | --- | --- | --- |
| 有 `manual*`（计算位置） | sorting / filtering / globalFilter / grouping / aggregation / expanding / pagination | 组里 `manualXxx: false`，预绑 row model 本地算，`data` 是全量数据 | `manualXxx: true`（我们的默认值，不用写）+ `onXxxChange` 发请求，`data` 是服务端返回的当前结果；分页另给 `rowCount` |
| 纯 state（无 `manual*`） | ordering / columnPinning / rowPinning / selection / visibility / sizing / cellSelection / cellSpanning | state 在本地（`useState` / `initialState`），重排/固定/勾选只改本地 | state 受控：服务端下发 `state.xxx`，`onXxxChange` 写回持久化。计算没有"搬到服务端"一说，搬的是 **state 的归属** |

**v9.3.1 事实核对（别造不存在的开关）：** 官方 `manual*` 只有 6 个——`manualSorting` / `manualFiltering` / `manualGrouping` / `manualAggregation` / `manualExpanding` / `manualPagination`。**没有 `manualGlobalFilter`**：全局筛选与列筛选共用 `manualFiltering`，Radio 切的是同一个开关。我们 `useTable` 的 `defaultGroups` 已把 sorting / columnFilters / pagination / expanded / grouping 默认为 `true`（服务端默认）；`manualAggregation` 官方默认 `false` 且不在默认组里——分组示例要演示服务端聚合时须在 `grouping` 组显式写 `manualAggregation: true`。

**Radio 驱动的示例骨架（排序为例，其余同构）：**

```tsx
const [side, setSide] = useState<'client' | 'server'>('client')
const [sorting, setSorting] = useState<SortingState>([])
const server = side === 'server'

const table = useTable({
  data: server ? serverRows : allRows,     // 服务端只给当前结果，客户端给全量
  columns,
  sorting: {
    state: sorting,
    manualSorting: server,                  // 唯一的模式分叉
    onSortingChange: (updater) => {
      const next = functionalUpdate(updater, sorting)
      setSorting(next)
      if (server) fetchPage({ sorting: next })  // 示例里 console.log + 本地模拟请求
    },
  },
})
// UI 共用：<RadioGroup value={side} .../> + <RenderTable table={table} />
```

**逐示例改造清单（primitive / UI 各一份）：**

| 示例 | Radio 分叉内容 |
| --- | --- |
| `sorting` / `filtering` / `grouping` / `pagination` / `expansion` | 现有客户端版加 Radio；服务端分支开 `manualXxx` + `onXxxChange` + 请求模拟 |
| `global-filter`（待补） | 与 filtering 共用 `manualFiltering`，Radio 同时切两者 |
| `facet`（待补） | 客户端用 `facetedUniqueValues`/`facetedMinMaxValues`；服务端分面计数随筛选请求一并返回 |
| `ordering` / `column-pinning` / `row-pinning` / `selection` / `visibility` / `sizing` | 纯 state：Radio 切"本地 state" vs "受控 state + 写回服务端"，无 manual 开关 |
| `server-interaction` | 保留为"全能力同时走服务端"的聚合示例；与 `remote-data` 改名后不重复 |

### 示例展示顺序（目标顺序）

**顺序的事实来源**：`docs/shared/src/table-manifest.ts` 的 `primitive` / `ui` 两个数组，各自用 `order` 字段排序；两个数组必须同步。全局规范 `docs/example-conventions.md` 与 `docs/conventions/docs-pipeline.md` 的硬约束：`basic` 必须第一；方向示例 id 用 `direction`（标题「LTR 与 RTL」），**不用 `ltr`**；收尾固定为 direction → css-variables → semantic-styles；独立 `useXxx` 逻辑示例最后（Table 无此类示例）。

**用户定的三段式**：① 外观/展示类在前（简单）；② 各 feature 居中，**相似的挨在一起**（行固定与列固定相邻）；③ 固定尾部 direction（`LTR 与 RTL`）→ css-variables → semantic-styles。

按此重排的目标顺序（`order` 留空档便于后续插入；primitive/UI 同名示例同序，`semantic-styles` 仅 UI、`column-menu` 补 UI 后两层同有）：

| order | 分组 | 示例 |
| --- | --- | --- |
| 10–90 | **外观 / 展示**（简单先行） | `basic`（10，必须第一）、`presentation`（20）、`appearance`（30）、`border-striped`（40）、`density`（50）、`ellipsis`（60）、`sticky`（70）、`scroll`（80）、`scroll-to`（90） |
| 100–160 | 结构与数据展示 | `header-grouping`（100）、`grouping`（110）、`tree`（120）、`expansion`（130）、`nested-table`（140）、`merged-cells`（150）、`summary`（160） |
| 170–220 | **数据操作**（双模式 Radio，见上节） | `sorting`（170）、`filtering`（180）、`global-filter`（190，待补）、`facet`（200，待补）、`pagination`（210）、`server-interaction`（220） |
| 230–250 | 选择 | `selection`（230）、`row-number`（240）、`cell-selection`（250，待补） |
| 260–280 | **固定（相邻）** | `column-pinning`（260）、`column-pinning-grouped`（270）、`row-pinning`（280） |
| 290–330 | 列布局 / 显隐 / 顺序 / 菜单 | `sizing`（290）、`visibility`（300）、`ordering`（310）、`column-menu`（320）、`column-context-menu`（330） |
| 340–370 | 拖拽（相邻） | `column-dnd`（340）、`group-dnd`（350）、`row-dnd`（360）、`cross-table-row-dnd`（370，待补，见 4.7） |
| 380–390 | 编辑 | `cell-editing`（380）、`row-editing`（390） |
| 400 | 虚拟化 | `virtual`（400） |
| 410–430 | **固定尾部** | `direction`（410，标题「LTR 与 RTL」，当前无此示例，待补）、`css-variables`（420）、`semantic-styles`（430，仅 UI） |

> 相对现状的主要变化：外观类从尾部整体前移；列固定（原 50/60）与行固定（原 70）本就相近，保持相邻并在同一组；数据操作类集中、每列带客户端/服务端 Radio；固定尾部按规范补齐 direction（当前 Table 没有 LTR/RTL 示例）。`order` 数字仅为目标建议，落地时按 10 的倍数留空档。

**新增三个场景的用户侧写法：**

```tsx
// ── 远程数据（remote-data）：就是默认形态——manual* 内置 true，只接状态回调 ──
// 受控 state 切片和 onXxxChange 全部收在各自的组里
const table = useTable({
  columns,
  data: rows,                        // 当前页数据（服务端返回）
  sorting: {
    state: sorting,
    onSortingChange: (next) => { setSorting(next); fetchPage({ sorting: next, ... }) },
  },
  columnFilters: {
    state: columnFilters,
    onColumnFiltersChange: (next) => { setColumnFilters(next); fetchPage({ filters: next }) },
  },
  pagination: {
    state: pagination,
    onPaginationChange: (next) => { setPagination(next); fetchPage({ pagination: next }) },
    rowCount: total,                 // 服务端总数，分页器靠它算页数
  },
})
<Table table={table} pagination={{ showTotal: true }} />
// manual* 默认即 true（服务端默认），一行都不用写；某项要本地处理才写 manualXxx: false。
// 排序按钮/筛选面板/分页器照常渲染（能力还在 enable* 这层），只是数据计算发生在服务端。

// ── 滚动加载更多（scroll-load）：onScroll 触底追加，无分页器 ──
const [rows, setRows] = useState([])
const loadMore = () => { if (loading || !hasMore) return; fetchNext().then((page) => setRows((r) => [...r, ...page])) }
<Table
  table={table}
  onScroll={({ top, max }) => max - top < 200 && loadMore()}
  loading={loading}
/>
// 触发条件（顶部留 200px 余量）、去重、hasMore 判断都是用户业务，Table 只给事件

// ── 列虚拟（virtual-columns）：列宽确定 + 横向滚动 ──
<Table
  table={table}
  scroll={{ x: 6000 }}               // 总宽由列宽和决定
  virtual={{ columns: true }}        // 行虚拟默认开，columns 开列轴
/>
```
