# Table Primitive 与 Ant Design Table 功能对齐

对照对象：Ant Design 6.x `Table`（[中文 API](https://ant.design/components/table-cn)）。本文做差距盘点与落点记录；**经确认的缺口已全部实现**（筛选增强除外，见 §3「明确不做」）。

先说清两边形态不同，很多"缺口"不是能力缺失，而是 API 形状不同：

- antd 是**配置式单组件**：`columns` + `dataSource` + 一堆布尔开关，内部全包（分页、筛选下拉、空态文案、locale）。
- 本项目是 **headless TanStack Table + 组合式 Primitive**：状态来自 TanStack feature，交互靠 `TableColumnSortButton`、`TableColumnFilterPanel`、`TableColumnResizeHandle`、`ColumnContextMenu`、`ColumnsPanel`、`TableVirtualBody` 等部件拼装，业务回调归调用方。

所以判据是「**用我们的部件能不能做出 antd 的同一行为**」，而不是「有没有同名的 prop」。按这个判据，配置式的 `components` / `getPopupContainer` / `shouldCellUpdate` 这类"内部钩子"多数不需要照搬（见 §4「不建议对齐」）。

---

## 一、已经对齐（含我们更强的部分）

| 能力          | antd                                | 我们的对应物                                                                                                  |
| ------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 表头分组      | `columns.children`                  | TanStack `headerGroups` + `TableHeader` 多行，且分组可跨固定区拼接                                            |
| 固定列        | `column.fixed: 'start' \| 'end'`    | `columnPinningFeature` + `getTableColumnPinStyles` / `getTableHeaderPinStyles`，边缘阴影、seam 分隔线处理完整 |
| 固定表头      | `scroll.y`                          | `TableRoot scroll.y` + `TableHeader` 吸顶，`--table-header-height` 实测驱动纵向滚动条起点                     |
| 横向滚动      | `scroll.x`                          | `TableRoot scroll.x` 写 `min-width`                                                                           |
| 行选择        | `rowSelection`（checkbox / radio）  | `createSelectionColumn({ type: 'checkbox' \| 'radio' })`，radio 无全选                                        |
| 行展开        | `expandable`                        | `createExpandColumn` + TanStack expanding，`expansion` / `nested-table` 示例                                  |
| 行/列合并     | `onCell` 返回 `rowSpan` / `colSpan` | `<TableCell rowSpan colSpan>` + `border` / `striped` 容错（`merged-cells`）                                   |
| 排序          | `column.sorter`                     | `sortingFeature` + `TableColumnSortButton`（表头图标与菜单排序项一致）                                       |
| 筛选          | `filters` / `filterDropdown`        | `meta.filter` 四种：`input` / `radio-select` / `checkbox-select` / `custom`，Popover + Listbox 组合           |
| 分页          | `pagination`                        | 项目 `PaginationRoot` 全家桶（总数、页码、每页条数、跳转），接 TanStack `pagination` state                    |
| 虚拟滚动      | `virtual`                           | `TableVirtualBody`（真 `<tbody>` + spacer 行，列宽/吸顶/固定列全部原生）                                      |
| 边框 / 斑马纹 | `bordered`                          | `TableRoot border` / `striped`，作用于 `td` 所以合并单元格同样生效                                            |
| 加载态        | `loading`（Spin）                   | `TableRoot loading`（body 区覆盖 + 项目 `Spinner`，行不卸载）                                                 |
| 空态          | `locale.emptyText`                  | 调用方在 body 里渲染 `TableCell colSpan` 一行（`tableEmptyClassName`）                                        |
| 列显隐        | `column.hidden`                     | `visibilityFeature` + `TableColumnsPanel` 三态树                                                              |
| 单元格省略    | `column.ellipsis`                   | `meta.ellipsis` / `TableCell ellipsis` / `TableHead ellipsis`，纯文本自动补 `title`，`{ title: false }` 可关  |
| 语义 DOM 钩子 | `classNames` / `styles`             | 每个部件都有 `data-slot`，直接写 CSS                                                                          |

我们**比 antd 多**（antd 需第三方插件或在 antd 里做不到）：

- 列宽拖拽 + 双击 autosize（`TableColumnResizeHandle` + core `autoSizeColumns`）、`onChange` / `onEnd` 两种提交时机。
- 行固定（`rowPinningFeature` + `top/bottom` 双 band，实测高度累加偏移）。
- 列拖拽、行拖拽、分组整组拖拽（项目 Sortable，pinned/group/层级约束在 primitive 层）。
- 表头右键菜单（排序 / 固定 / 移动 / 显隐 / autosize / 重置列）。
- 服务端交互的受控 state 写法（`onXxxChange` + 字段 diff，`server-interaction`）。
- 合并单元格下的网格与斑马纹一致（antd 的 `bordered` 在合并行上会缺线）。

---

## 二、本轮补齐（P0 / P1 / P2-11 全部落地）

| 项              | antd                                                 | 落点（已实现）                                                                                                                                                    | 示例         |
| --------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| P0-1 选择列细节 | `getCheckboxProps` / `hideSelectAll` / `columnWidth` | `createSelectionColumn` 增 `hideSelectAll`、`header`、`getRowProps(row) → { disabled, label, title }`、`align`（写进 `meta.align`）；宽度就是 `size`              | `selection`  |
| P0-1 跨页保选   | `preserveSelectedRowKeys`                            | 不进列工厂（列不持有数据）：受控 `rowSelection` + 调用方维护"选中 id 集合"，文档写明做法                                                                          | 文档         |
| P0-2 合计行     | `summary` / `Summary.fixed`                          | `TableFooter sticky`（sticky 挂表尾行，单元格改不透明底）+ 固定列单元格复用 `getTableColumnPinStyles`；列宽靠 `TableColGroup` 自动对齐                            | `summary`    |
| P0-3 页面级吸顶 | `sticky` + `offsetHeader` / `offsetScroll`           | `TableRoot sticky`：写 `--table-sticky-offset` / `--table-sticky-scroll-offset`，并**不自建滚动视口**（CSS 里 `overflow-x:auto` 祖先必然把 `overflow-y` 变 auto） | `sticky`     |
| P0-4 密度       | `size: large \| middle \| small`                     | `TableRoot density`；token 表在 `@fex-design/core/table/density`，渲染器只做「token → 容器变量」映射                                                              | `density`    |
| P1-5 ellipsis   | `ellipsis: { showTitle: false }`                     | `meta.ellipsis: boolean \| { title?: boolean }`，读判断 `getTableColumnEllipsisTitle`；自定义提示交给示例（Tooltip 不进 Primitive）                               | `ellipsis`   |
| P1-6 树形数据   | `children` + `expandable.*`                          | core `getTableSubRows` / `getTableExpandedRowIds` / `getTableTreeDepth`；默认展开全层用 `expanded: true`，点整行用 `getRowProps.onClick`，缩进仍归调用方          | `tree`       |
| P1-7 多列排序   | `sorter.multiple` / `sortDirections` / 提示          | 多列追加交给表格侧 TanStack `enableMultiSort` / `isMultiSortEvent`（Shift 点击），方向循环交给 `enableSortingRemoval`；`TableColumnSortButton` 只提供 `icon` 自定义，不标优先级、不做提示、不限定方向 | `sorting`    |
| P1-9 命令式滚动 | `Table.scrollTo` / `onScroll`                        | `TableRoot.scrollRef`（内部滚动视口）+ `onScrollChange`；虚拟化走 `ref.scrollToIndex`                                                                             | `scroll-to`  |
| P1-10 行 hover  | `rowHoverable`                                       | `TableRoot hoverable`：只把 `--table-row-hover-background` 写 `transparent`，不删 hover class（删了会改选中/展开态的优先级关系）                                  | `appearance` |
| P2-11 列对齐    | `column.align`                                       | `meta.align: 'start' \| 'center' \| 'end'` + `getTableColumnAlignClassName`；`TableCell` / `TableHead` 也有 `align` 单格覆盖                                      | `appearance` |
| P2-16 禁选反馈  | 禁用 checkbox 样式                                   | `getRowProps.disabled` 交给 Checkbox / Radio 自身渲染禁用态与 `aria-disabled`，`title` 解释原因                                                                   | `selection`  |

实现上都守住了仓库约束：逻辑进 core（density / tree），滚动只交出视口元素、框架层只适配（写变量、发布元素）、UI 层只组合；单文件不超 300 有效行。

---

## 三、明确不做

| 项                        | 为什么                                                                                                                                                                                                                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1-8 筛选增强             | `filterMode: 'tree'` / `filterSearch` 不做：现有 `input` / `radio-select` / `checkbox-select` 已覆盖日常需求，复杂筛选（树、搜索、区间）走 `meta.filter.type: 'custom'` 交给业务组件。再加一套树/搜索会把 Listbox 的关系、选中模型和 Popover 生命周期都复制一遍，收益不抵成本 |
| P2-12 `column.responsive` | 按断点隐藏列会与受控 `columnVisibility` state 打架，需要先定义"谁的 state 优先"，属设计问题，暂不做                                                                                                                                                                           |
| P2-13 `locale`            | 文案属产品决策，调用方给；排序按钮用内置 `aria-label` 三态文案承担无障碍，不提供 tooltip                                                                                                                                                                                                  |
| P2-14 `tableLayout: auto` | 我们恒为 `table-fixed`：resize、pinned、ellipsis 都依赖它。支持 auto 要定义这三者的降级规则，风险最高、收益最低，长期不做并写进限制                                                                                                                                           |
| P2-15 统一列配置          | TanStack 无等价物；需要的话在示例 helper 里做 `mergeColumnDefaults`，不进 Primitive                                                                                                                                                                                           |

---

## 四、不建议对齐

| antd 能力                                                   | 为什么不做                                                                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `dataSource` / `columns` 巨配置 + `components` 覆盖内部元素 | 我们是组合式，`TableHeader` / `TableBody` / 每个 cell 都是公开部件，等价能力是"直接写"，加配置只会造第二套渲染路径 |
| `getPopupContainer`                                         | 浮层统一走 `PopoverPortal` / `TooltipPortal`（挂 body）。确实需要时给浮层加 `container`，不做全局钩子              |
| `shouldCellUpdate`                                          | React 的 memo 心智，用 `memo` 包自定义 cell 组件即可；进 primitive 会诱导"用副作用控制渲染"                        |
| `Table.Summary` 的 JSX 命名空间                             | 用 `TableFooter + TableRow + TableCell` 表达，不新增 `Table.Summary.Cell` 这类第二套命名                           |
| 内置中文文案 / 自动分页默认条数                             | 文案与分页尺寸属产品决策，调用方给                                                                                 |
| `expandable.forceRender`                                    | 与虚拟化/卸载策略冲突，收益低                                                                                      |

---

## 五、仍可选的后续项

1. `preserveSelectedRowKeys` 做成示例（跨页选择 + 批量操作条），当前只有文档说明。
2. `expandIcon` 位置（antd 允许展开图标跟在任意列后）：现在由调用方决定 expand 列插在哪里，够用但没做"列的附属图标"。
3. 页面级 `sticky` 与横向滚动容器同时存在的场景，需要调用方自己提供滚动容器；如果后续常见，可以考虑内置一层"只横向滚动"的外壳。
4. `column.responsive` 需要先设计受控 state 的优先级，再决定是否进 Primitive。
