# Table：交互入口与 DOM 接线收敛（设计稿 v3）

## 0. 前两版的错误（先纠正）

1. **"dnd hook 必须在 useTable 之前"是错的。** `useTableColumnDnd` 第一个参数就是 `table`，只能在 `useTable` 之后。看起来要提前，是示例自己用裸 `useSortable` + `previewItems` 喂 state 追求"拖拽中重排 DOM"造成的。
2. **"全删 getXxxProps"方向错了。** `getRowProps` 等虽是底层逃生舱，但也是用户目前**唯一**能挂 `onClick` / `onContextMenu` / 鼠标事件的入口。全删等于删掉交互能力。antd 的正确做法是提供语义化的 `onRow`/`onCell`，把**用户交互**与**内部接线**分开。
3. **`wrapHeader` 用 `cloneElement` 无法跨框架。** Solid/Angular/Svelte 没有 clone，契约层禁止出现 `ReactElement` 包装函数。
4. **`scrollRef` 与 `meta.getSpan` 是多余设计。** 前者与已有 `ref` 重复；后者应是静态值 `meta.span`。

## 1. 原则

- **用户交互有正规入口**：`onRow` / `onHeaderRow` / `onCell` / `onHeaderCell`（antd 风格），返回原生事件属性。
- **内部接线不外泄**：DnD 的 ref/data/style、树缩进、分组底色、selection a11y、右键菜单全部内部完成，不占用户回调。
- **跨框架一致**：对外 API 只有数据、回调（返回 native attrs 或 void）、静态配置；五框架用各自原生方式实现，契约层不出现 React 节点操作。
- **静态配置用值，不用函数**：能用静态值表达的（如合并单元格）就不套 `getXxx()` 回调。

## 2. 逐项设计

### 2.1 新增用户交互入口 `onRow` / `onHeaderRow` / `onCell` / `onHeaderCell`（对齐 antd）

UI 与 Primitive 两层 Table 都暴露；签名按行/表头行/单元格/表头单元格给出原生属性：

```tsx
onRow?: (row: Row<TFeatures, TData>, index: number) => HTMLAttributes<HTMLElement> | undefined
onHeaderRow?: (headerGroup: HeaderGroup<TFeatures, TData>, index: number) => HTMLAttributes<HTMLElement> | undefined
onCell?: (cell: Cell<TFeatures, TData>) => TdHTMLAttributes<HTMLTableCellElement> | undefined
onHeaderCell?: (header: Header<TFeatures, TData>) => ThHTMLAttributes<HTMLTableCellElement> | undefined
```

- 用户挂 `onClick` / `onDoubleClick` / `onContextMenu` / `onMouseEnter` 等走这里（截图 antd 的用法）。
- 与内部接线合并：渲染层先算内部的 props（DnD/缩进/a11y），再叠加用户 `onXxx` 的返回值；事件冲突时用户回调后调、可覆盖。
- 底层 `DataTable.getHeaderProps/getCellProps/getRowProps` 保留为**内部适配契约**（vue/solid/svelte 已有同款），不再作为 UI/Primitive Table 的对应用户入口。

### 2.2 DnD → `dnd` prop（删 hook）

```tsx
<Table
  table={table}
  dnd={{ axis: 'x', onChange: (next) => setOrder(next), canDrop, onDrop }}
/>
```

- Table 内部创建 sortable controller，把 ref/style/data 绑到 th/td/tr、渲染浮层。
- 放弃"拖拽中重排 DOM"：用 sortable 自带 CSS transform（FLIP）做视觉预览，松手才 `onChange` 提交 → hook 无需先于 `useTable`，`previewItems` 不喂 state。
- **删除** `useTableColumnDnd` / `useTableRowDnd`（当前零调用、纯死代码）；约束判定 `canReorderColumns` / `canReorderRows` 作为 core 纯函数保留，供 `dnd.canDrop` 或内置策略用。
- 跨区/分组策略作为 `dnd` 可选字段，几何逻辑在 core，各框架适配层只贴 DOM。

### 2.3 合并单元格 → 列 meta 静态 `span` + `onCell`（删 `getCellSpan`/`getHeaderSpan`）

按 antd 语义：

- **表头列合并**：列定义静态配置 `meta.span: { colSpan: 2 }`（表头只支持列合并）。
- **数据单元格合并**：`onCell` 返回 `{ colSpan, rowSpan }`，值为 `0` 则不渲染该格（antd 语义）；被覆盖格不渲染。
- 删除顶层 `getCellSpan` / `getHeaderSpan`。`meta.span` 是静态值不是 `getSpan()` 函数。

### 2.4 树展开 → 内置（`expanded`）

- TanStack 已有 `expanded`：Table 内部给可展开行绑点击切换（跳过行内按钮），按 `row.depth` 缩进展开列/名称列。
- 用户给开关 `expandOnRowClick` / `rowIndent`；不再手写 `getRowProps`/`getCellProps`。

### 2.5 右键菜单 → `contextMenu` prop

- 开启时 Table 内部给 th 绑 `onContextMenu` 弹菜单；未开启不绑。
- 不用 `cloneElement`；菜单项是数据配置，五框架都能实现。删除 `wrapHeader`。

### 2.6 分组底色 / selection a11y → 内置

- 分组行底色：`row.getIsGrouped()` → 内部语义 class。
- selection a11y：走 selection meta 的 `label`/`title`（示例里 `getRowProps` 传的 `label` 本就不是合法 HTML 属性，是 bug）。

### 2.7 `scrollRef` → `ref`；`onScrollChange` → `onScroll`

- 删 `scrollRef`，让 Table 的 `ref` 用合成 ref 指向滚动视口，拿到即可 `scrollTo`。
- `onScrollChange` 改名 `onScroll`，签名保持 `(position: { top, left }) => void`。
- sticky（页面级吸顶）不自建视口时 `ref.current` 为 `null`。

## 3. API 变更汇总

| 删除 | 改名 / 重定向 | 新增 / 内置 |
| --- | --- | --- |
| `useTableColumnDnd` / `useTableRowDnd`（死代码）、`getHeaderProps`/`getCellProps`/`getRowProps`（UI/Primitive 层）、`getCellSpan`/`getHeaderSpan`、`wrapHeader`、`scrollRef` | `onScrollChange`→`onScroll`；Table `ref` 指向滚动视口；底层 `DataTable.getXxxProps` 降级为内部契约 | `onRow`/`onHeaderRow`/`onCell`/`onHeaderCell`（用户交互入口）、`dnd`、`contextMenu`、`expandOnRowClick`/`rowIndent`；合并单元格用列 `meta.span` 静态值 + `onCell` |

## 4. 跨框架一致性（硬约束）

- 对外 API 只用数据 + 回调（返回 native attrs 或 void）+ 静态配置。
- 契约层禁止 `ReactElement` / `cloneElement` / `ReactNode` 包装函数；浮层/菜单 DOM 由各框架适配层渲染。
- DnD/表格几何在 core（框架无关）；React 用 hook/JSX，Solid 用 signal，Vue 用 SFC+emit，Svelte 用 runes，Angular 用 standalone+signal。
- 五框架底层 `DataTable` 已有的 `getXxxProps` 保留作内部适配，不对外宣称为交互入口。

## 5. 实现范围

- 先 React UI/Primitive 两层；其余四框架随后按 §4 同步。
- 示例：column-dnd / group-dnd / row-dnd / tree / expansion / grouping / selection / column-context-menu / server-interaction / merged-cells / scroll-to / virtual，以及所有用 `getRowProps` 挂交互的示例（改为 `onRow`）。
- 同步：table-types / core table types / API JSON / manifest / 设计文档 / 源码展示产物；类型检查确认无新增错误。
