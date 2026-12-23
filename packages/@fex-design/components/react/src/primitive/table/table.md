# Table Primitive

## 用途

`Table` Primitive 提供基于 TanStack Table 的表格逻辑连接、语义表格原子部件和可组合的列、筛选、拖拽及虚拟化能力。Table 不创建业务数据副本，状态和 feature API 使用 TanStack 原生接口。

## 导入

```tsx
import {
  TableRoot,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  createSelectionColumn,
  createExpandColumn,
  createRowNumberColumn,
} from '@fex-design/react/primitive/table'
```

## 原子组件

- `TableRoot`
- `TableHeader`
- `TableBody`
- `TableRow`
- `TableHead`
- `TableFooter`
- `TableCell`
- `TableCaption`

原子组件只负责语义 DOM、原生属性、class/style 和组合关系。

表头列之间的分隔符由 `tableHeadClassName` 的 `after` 伪元素画，形状对齐 ag-grid：2px 宽、占表头高度的 30%、垂直居中（`after:top-1/2 after:h-[30%] after:w-[2px] after:-translate-y-1/2`），而不是过去那种 `inset-y-2` 的满高细线。满高线读起来像网格线，短竖线才读作「表头标签之间的分隔」。三个细节：

- 高度用百分比，密度切换（`h-8` / `h-10` / `h-12`）时比例自动跟随，不用为每档写死 px。
- 颜色用 `bg-foreground/15` 而不是 `bg-border`：border 太接近表头底色（亮色下 `#e5e5e5` on `#f5f5f5`，几乎看不见），前景色 15% 混合后约 `#d1d1d1`，与深一级的中性灰同档；暗色主题下自动变成浅色线，不需要单独定义 token。
- `[&:last-child]:after:hidden` 让最后一列不画分隔线；开 `border` 时用 `[&_th]:after:hidden` 关掉全部短竖线，改由单元格真实边框表达列边界（旧 data-table 的 `bordered` 变体也是这个做法）。

`TableRoot` 支持 `loading?: boolean | { spinning, content, label, className, style }`、`scroll?: { x?: number | string | true; y?: number | string }`，以及两个展示开关：`border?: boolean`（给每个 `th` / `td` 画 inline-end 与 bottom 边框，形成完整网格，同时关掉表头的短竖线分隔符）和 `striped?: boolean`（偶数行加浅色底，形成斑马纹）。`loading` 是 **body 区域**上的覆盖层：默认内容就是项目 `Spinner` + `label`（`content` 可整体替换），覆盖层从表头下沿开始，因此表头常驻可读，`aria-busy` 同步到 `<table>` 和容器。底下原有的行留在 DOM 里，所以刷新时表格高度、列宽和滚动位置都不跳；首次加载还没有行可盖时，`loading` 期间滚动区带 `min-h-24` 兜底，遮罩不会塌成 0 高。有没有数据、要不要请求由调用方判断。空态刻意不挂在容器上：无行时由调用方在 `TableBody` 里渲染一行跨所有列的单元格（`presentation` 示例），表头、列宽、边框因此不用另做一套。`border` / `striped` 是纯样式，挂在容器上用后代选择器生效，因此 `rowSpan` / `colSpan` 的合并单元格同样带网格与斑马纹。两者可以单独使用，也可以像「行/列合并」示例那样同时打开。

`scroll` 只声明尺寸意图，不开关滚动条：不传时容器按内容自适应，内容超出才出现滚动条；`scroll.x` 写入表格 `min-width`（number 视为 px），列宽合计超过容器即横向滚动；`scroll.y` 写入滚动区 `max-height`，行数超出后正文纵向滚动，`TableHeader` 自身是 `sticky top-0`，表头自动吸顶。滚动条始终由项目 Scrollbar Primitive（`ScrollbarRoot` + `ScrollbarViewport` + 横/纵向 Bar）渲染，没有溢出时 Bar 自动隐藏。

滚动条与 sticky 图层的层级是硬约束：表头 `z-30`、pinned 单元格与固定行 `z-20`，Bar 默认的 `z-10` 会被这些实色图层一段段盖住，滑块只剩下几截"露"在缝隙里。所以 `TableRoot` / `TableViewport` 的 Bar 统一提到 `z-40`。纵向 Bar 也不用默认的 `inset-y-0`，而是从表头下方开始（`top: var(--table-header-height)`）：`--table-header-height` 由 `useTableHeaderOffset` 用 `ResizeObserver` 实测写入滚动根节点，分组表头两行、密度切换、字体或缩放变化都会自动跟随，滑块因此不会压在表头文字上。

表格用 `border-separate` + `border-spacing-0`，而不是 `border-collapse`：collapse 模式把单元格边框提升到表格图层绘制，sticky 区（固定行、吸顶表头）之间会留下发丝级空隙，被遮住的滚动行就从缝隙里透出来，表现为一截被裁掉的文字。separate 模式下每行的背景和边框都在自己的绘制盒里，固定区边缘到边缘都是实色。相应地，行边框写在单元格上（`[&>td]:border-b`），表头底边写在最后一行表头上（`[&>tr:last-child>th]:border-b`）。

`TableRoot` 的其余开关都是"写变量/切换一条渲染路线"，不引入第二套渲染：

- `density`：`sm | md | lg` 一次写 `--table-row-height`、`--table-cell-padding-x/y`（token 在 `@fex-design/core/table/density`，`md` 就是原来的默认值）。列宽与 resize 不受影响。
- `sticky`：**页面级**吸顶（见「页面级吸顶」）。开了它就不自建滚动视口，也不渲染 Scrollbar。
- `hoverable`：默认 `true`；`false` 只把 `--table-row-hover-background` 写成 `transparent`，不删行上的 hover class——删了会让 `data-[state=selected]` / `has-aria-expanded` 的优先级关系变调，选中行反而可能失去底色。
- `onScrollChange`：滚动位置变化 `{ top, left, max }`，来自真正滚动的那层视口。
- `ref`：命令式句柄 `TableRootHandle`（`scrollTo`），见「命令式滚动」。
- `containerStyle`：和 `containerClassName` 同一层，按计算结果写变量时用。

## TanStack 连接

Table 不包装 TanStack，逻辑直接使用 TanStack v9 的 `useTable`，能力按需注册在 `tableFeatures` 中：

```tsx
import { createCoreRowModel, tableFeatures, useTable } from '@tanstack/react-table'

const features = tableFeatures({})

const table = useTable({
  features,
  data,
  columns,
  getRowId: (row) => row.id,
  state,
  onSortingChange,
  onColumnFiltersChange,
  onPaginationChange,
})
```

行模型（`coreRowModel`、`sortedRowModel`、`filteredRowModel`、`groupedRowModel`、`expandedRowModel`、`paginatedRowModel` 等）与 `sortFns`、`filterFns`、`aggregationFns` 都注册在 `tableFeatures` 里；`manualXxx` 默认按 TanStack 原生语义为 `false`，做服务端数据时再显式打开。

数据渲染直接使用 TanStack instance 和原子组件：

```tsx
<TableRoot>
  <TableHeader>
    {table.getHeaderGroups().map((group) => (
      <TableRow key={group.id}>
        {group.headers.map((header) => (
          <TableHead key={header.id} colSpan={header.colSpan}>
            {header.isPlaceholder ? null : <table.FlexRender header={header} />}
          </TableHead>
        ))}
      </TableRow>
    ))}
  </TableHeader>
  <TableBody>
    {table.getRowModel().rows.map((row) => (
      <TableRow key={row.id}>
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id}>
            <table.FlexRender cell={cell} />
          </TableCell>
        ))}
      </TableRow>
    ))}
  </TableBody>
</TableRoot>
```

## Feature 组件

### selection、expansion 和 row number 列

`createSelectionColumn` 和 `createExpandColumn` 返回标准 TanStack `ColumnDef`。`useTable` 会在传了 `rowSelection` / `expanded` 组时自动插入对应列，并把组配置里的列配置键（`type`、`size`、`align`、`ariaLabel`、`header`、`hideSelectAll`、`getCheckboxProps`、`getHeaderCheckboxProps`、`cell`、`expandRowByClick`）整体交给工厂；手动创建工厂列塞进 `columns` 的写法只在没有配置需求或要精确控制列位置时才用。列位置、是否 pinned 和是否可拖拽仍由组的 `column`（`SpecialColumnConfig`）决定。

selection 使用 Checkbox Primitive 的 `CheckboxRoot`、`CheckboxControl` 和 `CheckboxIndicator`。expand 使用 Primitive `Button`。

`createSelectionColumn({ type })` 支持两种类型：

- `type: 'checkbox'`（默认）：Checkbox，表头带全选；`getIsSomeRowsSelected()` 在全部选中时同样为 `true`，因此 indeterminate 需要写成 `getIsSomeRowsSelected() && !getIsAllRowsSelected()`，否则全选会渲染成半选横线。
- `type: 'radio'`：Radio Primitive，表头不渲染全选；单选互斥由表格选项 `enableMultiRowSelection: false` 保证，选中新行时 TanStack 会清空旧 id。

两种类型都读取 `row.getCanSelect()`，行是否可选由表格或列上的 `enableRowSelection` 谓词决定；返回 `false` 时 Checkbox 禁用、RadioGroup 整体禁用。在此之上还有四个细节开关：

- `hideSelectAll`：表头不渲染全选（列头留空）。有行禁选时全选语义容易误读，只保留行内勾选更清楚。`type: 'radio'` 本来就没有表头控件。
- `header`：整体接管表头内容，给了之后 `hideSelectAll` 不再参与。
- `getCheckboxProps(row)`：逐行给 `disabled` / `label` / `title`。禁选的样式与 `aria-disabled` 由 Checkbox / Radio 自己渲染，这里只决定 props，不改 TanStack 的选择状态；`title` 适合解释「为什么这行不能选」。
- `getHeaderCheckboxProps()`：表头全选控件的 `disabled` / `label` / `title`。
- `cell(row, checked)`：整体替换默认的 Checkbox / Radio，返回自定义渲染。
- `align`：写进 `meta.align`，与数据列同一套对齐规则。

父子联动默认开启（TanStack `enableSubRowSelection` 默认 `true`）：选父行会带上子行，解除联动显式传 `enableSubRowSelection: false`。失效 key 修剪也由 core 统一做：`rowSelection` 组默认（`preserveSelectedRowKeys` 不传或 `false`）会把不在当前 `data` 里的选中 key 从受控 state 剪掉——服务端分页翻页后上一页的选中会被剪掉，跨页保留选中项显式传 `preserveSelectedRowKeys: true`；没有任何 rowSelection state 时不注入，非受控语义不变。

`createExpandColumn` 只渲染 +/- 按钮：Primitive 是 headless 的，单元格由调用方渲染，因此不会自动按 `row.depth` 缩进。树形缩进由 `getTableRowIndentStyle(row, { size?, base? })` 提供，返回可合并进单元格 `style` 的 `{ paddingInlineStart }`（默认每层 20px、基准 12px 与 `px-3` 一致，`size: 0` 关闭）；调用方决定它作用在哪些列，通常是展开列 + 首个数据列，其余列保持对齐。展开列一起缩进时，要给 `createExpandColumn({ size })` 留足最深层按钮的空间：`12 + depth * size + 28 + 12` px（左 padding、按钮宽、右 padding）。`nested-table` 示例用独立子表格表达层级，不使用缩进。

`createRowNumberColumn({ scope })` 生成序号列，`scope: 'page'`（默认）每页从 1 重新数，`scope: 'all'` 跨页连续。编号取 `row.getDisplayIndex()`（当前显示顺序、分页之前的零基下标）而不是 `row.index`——后者是原始数据下标，排序或筛选后和屏幕上看到的顺序对不上；分页偏移由列自己从 `table.atoms.pagination` 读，不要求调用方再传。`header` 默认「序号」，`align` 默认居中并写进 `meta.align`。

### 表头控制

- `TableColumnSortButton`
- `TableColumnFilterTrigger`

默认图标来自仓库 icons：

- 未排序：`ChevronsUpDown`
- 升序：`ArrowUp`
- 降序：`ArrowDown`
- 筛选：`Funnel`

列固定不设表头按钮：静态固定写在 `useTable` 的 `columnPinning` 配置或列 `fixed` 上，交互式固定走列菜单的 `pin` 策略（`No Pin` / `Pin Left` / `Pin Right`）。

`TableColumnSortButton` 只负责表头里一个排序按钮的呈现：点击交给 TanStack 的 `getToggleSortingHandler()`，方向循环、取消和多列追加全由表格侧的 `enableMultiSort` / `isMultiSortEvent` / `enableSortingRemoval` 决定，组件不重复实现这些逻辑，也不显示排序键的优先级角标（前端不关心排序键顺序，那是服务端的事）。无障碍文案由内置 `aria-label` 承担（`Sort column` / `Sorted ascending` / `Sorted descending`），没有 tooltip。

单列与多列互斥，配置在 `useTable` 表格级：单列就是默认的 `enableMultiSort: false`，点新列会替换当前排序；多列把 `enableMultiSort` 打开即可。TanStack 默认要求按住 Shift 才算追加（`isMultiSortEvent: (e) => e.shiftKey`），这个交互太隐蔽；示例用 `isMultiSortEvent: () => true` 覆盖，多列模式下直接点第二个表头就叠加，不需要按 Shift。因为 `enableMultiSort: false` 时 `getCanMultiSort()` 返回 false，这个覆盖不会让单列模式意外变成多列。切换模式时调 `table.setSorting([])` 清掉上一种模式的残留排序。

图标只有一个出口 `icon`，二选一：

- 传对象 `{ none?, asc?, desc? }`：按三态给节点，没给的态回落内置箭头；
- 传函数 `(state: TableSortState) => ReactNode`：`state.sorted` 为 `none | asc | desc`，自行渲染，适合用同一个图标靠高亮表达状态。

不传 `icon` 时用内置箭头。`className` 与 `style` 成对，都作用在按钮本体。`TableColumnFilterTrigger` 同样有成对的 `className` / `style`。

### 筛选面板

`TableColumnFilterPanel` 自身提供 Popover，并从 `columnDef.meta.filter` 读取筛选定义。支持 `input`、`radio-select`、`checkbox-select` 和 `custom`。前两种通过 `popover={false}` 接入 Select 内容层，复用 Table 的唯一 Popover，默认展示文本和选中 Check icon。`input` 使用 Input Primitive：输入时实时过滤，按 Enter 确认并收起浮层（输入法组合中的 Enter 不触发）。`custom` 调用 `popup({ column, value, onChange, close, meta })`，组件调用 `onChange` 后由 Primitive 写入 TanStack column filter；自定义控件操作完成时可调用 `close()` 主动收起浮层。`options` 只用于两种 select，`defaultValue` 只用于没有 TanStack filter value 时的初始展示。筛选触发图标可以通过 `meta.filterIcon` 或 `trigger` 替换。

面板通过 `PopoverPortal` 挂到 `body`：`TableRoot` 内部是 `overflow: auto` 的滚动区，就地渲染的 Popover 会在第一行处被裁掉，`position: absolute` 的坐标也会相对错误的 offset parent 计算，弹出位置和触发按钮对不上。多选面板不会在选中后自动关闭，关闭交给外部点击或 `Escape`，否则一次只能勾一项。

列已筛选时，触发图标从空心漏斗变成**实心漏斗**（同一路径 `fill-current`），按钮同时带 `data-active="true"`，`aria-label` 变为 `Filter column (active)`。这里不用 `text-primary` 单独做提示：本主题的 `primary` 是中性墨色（亮色 `oklch(0.205 0 0)`、暗色 `oklch(0.985 0 0)`），和 `foreground` 几乎同色，只换颜色肉眼看不出来；也不给 28px 图标加底色块，否则表头会跳出一排实心方块。要自定义这个状态，用 `data-[active=true]:*` 或 `trigger` 自己接管就行。

「已筛选」的判定不只是 `value !== undefined`：输入框清空会留下 `''`，多选全取消会留下 `[]`，两者都不缩小结果集，所以触发器和面板统一走 `isColumnFilterActive`，并且在 `onChange` 时把这类空值还原成 `undefined`（否则取消最后一个勾选后仍显示为已筛选，且下一次打开面板会带着空数组）。

四种 `type` 只决定**控件**，筛选逻辑仍由列上的 `filterFn` 决定，两者的取值形态必须对上：

| type              | `value` 形态                           | 常用 `filterFn`                                     |
| ----------------- | -------------------------------------- | --------------------------------------------------- |
| `input`           | `string`                               | `filterFn_includesString`                           |
| `radio-select`    | 单个值                                 | `filterFn_equalsString`                             |
| `checkbox-select` | 数组                                   | `filterFn_arrIncludes` / `filterFn_arrIncludesSome` |
| `custom`          | 由 `dropdown` 自行决定（数字、区间等） | 对应比较函数，如 `filterFn_greaterThanOrEqualTo`    |

v9 里**字符串形式只在 `tableFeatures({ filterFns })` 注册过才生效**，默认注册表也不含 `greaterThanOrEqualTo` 这类比较函数：写成 `filterFn: 'greaterThanOrEqualTo'` 不会报错，只是筛选静默不生效。直接把 `filterFn_*` 函数交给列最稳妥。

表头渲染函数要在组件外定义（或 `useMemo`）。每次 `setFilterValue` 都会重渲染表格，写在组件内的 `header: ({ column }) => ...` 会得到新的函数身份，React 因此卸载并重建整个表头子树——包含 Popover，于是「选完一项面板就自己关掉了」。

```tsx
{
  accessorKey: 'status',
  header: filterHeader('Status'), // 稳定引用，别在渲染里新建
  meta: {
    filter: {
      type: 'radio-select',
      queryKey: 'status',
      defaultValue: undefined,
      options: [
        { value: 'open', label: 'Open' },
        { value: 'closed', label: 'Closed' },
      ],
    },
  },
  filterFn: filterFn_equalsString,
},
{
  accessorKey: 'tags',
  meta: { filter: { type: 'checkbox-select', options: tagOptions } },
  filterFn: filterFn_arrIncludes,
},
{
  accessorKey: 'progress',
  meta: {
    filter: {
      type: 'custom',
      dropdown: ({ value, onChange }) => <RangeFilter value={value} onChange={onChange} />,
    },
  },
  filterFn: filterFn_greaterThanOrEqualTo,
}
```

### Columns Panel

`TableColumnsPanel` 提供 Popover、搜索、Checkbox 显隐和 Sortable 拖拽排序：

- `showCheckbox` / `showHandle` 默认都是 `true`；纯排序场景（列顺序示例）传 `showCheckbox={false}`，不需要把把手藏起来也能拖拽 —— 整行都是拖拽区，把手只是视觉提示。
- `enableReorder` 默认 `true`。纯显隐示例传 `enableReorder={false} showHandle={false}`：不渲染拖拽把手、不绑定 Sortable 条目、也不显示 Reset order，面板只保留与显隐相关的能力。
- 面板按列的顶层分组归类，分组标题来自组列的 `header` / `meta.label`；列顺序仍跟随 `columnOrder`，隐藏列依旧会出现在原分组里；未分组列作为顶层节点直接出现，不包一层假分组。
- 面板直接使用项目 `Tree` primitive（`TreeRoot` / `TreeViewport` / `TreeItem` / `TreeTrigger` / `TreeCheckbox` / `TreeTitle`）表达分组：组是父节点，列是子节点，父节点三态勾选来自 `checkFeature({ mode: 'cascade' })`，点击半选态等于全选。
- 排序开启时分组行也有把手：sortable 的 `items` 是「分组槽 + 叶列槽」序列。拖分组 = 整组移动（展开槽位顺序时按列自身归属，整块跟随分组槽位）；拖叶列 = 单列移动，落进哪个分组就属于哪个分组（按「最近的分组槽位」归属，ag-grid 语义）。`expandSlotOrder` 负责把槽位顺序展开回叶列 `columnOrder`，展开语义必须与树渲染的归属语义一致。
- 拖拽中把整行克隆成 overlay（`createPortal` 到 body + `sortable.getOverlayStyle()` 跟随指针），否则活动行留在滚动容器里会被裁切、交换过程也看不清。core 的 `startPointerDrag` 现在量 item 元素本身得到 `activeRect`（以前量 pointerdown 的 currentTarget，从把手起拖时只有把手那么大，会把占位行压扁、浮层缩成小块）。
- Tree 是外部 store：传给 `TreeRoot` 的 `treeData` / `checkedKeys` / `expandedKeys` 必须按内容稳定，否则 `updateOptions()` 每次 render 都发布快照，触发 React「Maximum update depth exceeded」。用「拖拽对象类型 + 槽位顺序 + 可见性 + 搜索词」的签名把未变化的 render 挡在 `useMemo` 外面。
- 把手必须用项目 `SortableHandle` 并以 `getHandleProps(id)` 绑定（分组行绑 `group:<id>`）。漏传 id 会让 core 以 `undefined` 作为 activeId 起拖，表现就是「抓住把手完全拖不动」（整行其它位置仍可拖）。
- visibility 使用 `column.getIsVisible()` 和 `column.toggleVisibility()`。面板条目必须来自 `getAllLeafColumns()`（含隐藏列），不能用可见列集合，否则取消勾选后该列从面板消失、无法勾回来。
- order 使用 `table.setColumnOrder()`；v9 的 start/end 固定区按 `columnPinning.start/end` 渲染，拖拽后要同时提交新的分区归属，否则固定列拖了看不到变化。跨区落点语义由示例 helper `zonesAfterDrop` 计算：`'insert'`（默认，ag-grid 语义）让 active 采用 over 所在区；`'swap'` 让 active 与 over 互换位置和固定归属。
- 表头拖拽的 `items` 采用渲染顺序（start → center → end，仅可见列），几何判定才与实际 DOM 一致；Columns Panel 的 `items` 用 `getAllLeafColumns()`（含隐藏列），示例 helper `canReorderColumnIds` 的 `sourceOrder` 与各自 `items` 保持同一顺序。
- 组件本身不内建任何落点限制：group、pinned-left、center、pinned-right 之间都可自由拖拽。需要约束时由调用方（示例 helper `canReorderColumnIds` / `canReorderRows`，或自己的策略）在 `useSortable` 的 `canDrop` 里判断。
- 底部按钮只渲染当前启用的能力：`showCheckbox` 对应 Show all，`enableReorder` 对应 Reset order；两个都关掉时连分隔栏也不渲染。
- `TableColumnsPanel` 转发 `canDrop`、`onChange` 和完整 Sortable 生命周期回调。

### 虚拟化

行虚拟化不另建一套渲染管线：`TableVirtualBody` 渲染的还是 `<tbody>` + `<tr>`，只把「渲染哪些行」交给 `@tanstack/react-virtual`。

- 用法是替换 `TableBody`：`TableRoot` 负责滚动容器（`scroll.y` 给高度，表头吸顶），`TableHeader` / `TableColGroup` 照常写，`TableVirtualBody` 只接管表体。
- 未渲染的行由上下两条占位行撑高度：`aria-hidden` 的 `<tr>` 里放一个 `colSpan` 等于渲染列数的 `<td>`，高度就是可视区间上下空出来的 px，内边距和边框清零。所以滚动条长度、列宽对齐、pinned 单元格、`table-fixed` 布局全都还是原生表格行为。
- `columnCount` 必须传真实渲染列数（`getTableOrderedLeafColumns(table).length`），占位行靠它横跨整行；传小了占位行只占前几列，下面的列会没有高度。
- `estimateSize` 默认 40px，与 `td` 的 `h-10` 一致，所以行高统一时不用传。行高确实不统一时传函数按 index 返回，并且把 `overscan` 调大——算错的代价是滚动到那里位置会跳。
- 滚动视口由外壳提供：`TableRoot` / `TableViewport` 把**真正滚动的元素**（`ScrollbarViewport`）用 `TableScrollContext` 发布出来，`TableVirtualBody` 直接取用；自建外壳请用 `TableViewport`，不要拿 `<table>` 或外层 div 当滚动元素——它们的 `scrollTop` 恒为 0，虚拟列表会永远停在第一屏。
- 发布的是元素本身而不是 ref：ref 只在 commit 阶段赋值，子组件首帧渲染读到的一定是 `null`，且之后不会自己再渲染；空表体就是这么来的。
- 不在滚动外壳里时退回全量渲染，而不是渲染一张空表。
- 行数、`getRowId`、排序过滤等都还是 TanStack 的 row model 决定：`items` 通常就是 `table.getRowModel().rows`，虚拟化只影响「画哪几行」，不影响「有哪几行」。
- 定位到某一行用 `ref.scrollToIndex(index, { align })`：可视区间由 virtualizer 接管，`TableRoot` 上按像素改 `scrollTop` 的做法会被下一帧纠正。`getVisibleRange()` 返回当前渲染的行区间，排查「滚到底少一行」时用它。

`TableViewport` 提供普通表格滚动容器和项目 Scrollbar。调用方可以把 `TableHeader` 放在 sticky 区域，把 `TableBody` 放在同一个 viewport 内，并通过列或单元格 class 组合 pinned sticky 定位。

`getTableColumnPinStyles(column)` 直接使用 TanStack 的 pinned position API，返回 header 和 body 都能复用的 logical inset、sticky position 和 z-index。

表头单元格用 `getTableHeaderPinStyles(header)` + `getTableHeaderPinPosition(header)`，它们考虑分组：

- TanStack 按 pin 区域构建表头，跨区域的父分组会被拆成「每个区域一个单元格」，所以一个组头是否固定取决于它**在该区域内覆盖的叶列**是否全部同向 pin。`Person` 组只 pin `Department` 时，固定区里出现一个只覆盖 `Department` 的 `Person` 表头，滚动区里还会有一个覆盖 `Status` 的 `Person` 表头（antd 同样如此）。
- `header.getLeafHeaders()` 会把组列自身作为最后一个元素返回（`Person` → `[department, person]`），`getTableHeaderLeafColumns(header)` 负责去掉这个尾项，偏移才能对上。
- 表头必须按区域渲染：`getStartHeaderGroups()` / `getCenterHeaderGroups()` / `getEndHeaderGroups()` 逐行拼接，让每个表头单元格的 `colSpan` 落在单一区域内，分组表头才可能被 pin；直接用 `getHeaderGroups()` 会让组头跨过接缝而无法 sticky。
- 表体单元格顺序也要按 `getStartVisibleLeafColumns()` / `getCenterVisibleLeafColumns()` / `getEndVisibleLeafColumns()` 拼，`getVisibleLeafColumns()` 保留的是列定义顺序，pin 的列不在定义顺序两端时会和表头错位。

手写表头/表体时直接复用组件导出的三个读取函数，不必每次自己处理 pin 分区和可见性兜底：

- `getTableLeafColumns(table)`：可见叶子列；未注册 `columnVisibilityFeature` 时回退 `getAllLeafColumns()`。
- `getTableOrderedLeafColumns(table)`：按渲染顺序返回叶子列（pin start → center → pin end），与上面「表体单元格顺序」一致。
- `getTableVisibleCells(table, row)`：返回某行在渲染顺序下的单元格，和 `getTableOrderedLeafColumns` 一一对应，表头固定后表体不会错位。

受控回调拿到的 `Updater` 用 TanStack 自带的 `functionalUpdate(updater, previous)` 解析成下一状态即可，组件不再重复提供同类工具。

v9 的 `initialState.columnPinning` 必须同时给出 `start` 和 `end`（不需要的一侧给 `[]`），只给一侧时 `getEndLeafColumns` 会读取 `undefined.length` 抛错。

这要求调用方在 `tableFeatures()` 里同时注册 `columnPinningFeature` 和 `columnSizingFeature`：pinning feature 只记录「哪些列被 pin」，偏移量 `column.getStart('start')` / `column.getAfter('end')` 由 sizing feature 维护（它持有列宽与偏移表），ColumnDef 的 `size` 也只在注册 sizing 后才有类型。只注册 pinning 时偏移会静默退化为 0，单列固定看不出差别，多列固定就会叠在一起。

`tablePinnedCellClassName` / `tablePinnedHeaderCellClassName` 负责 pinned 单元格的不透明背景，`tablePinnedStartEdgeClassName` / `tablePinnedEndEdgeClassName` 在滚动接缝处叠加 32px 的 `after` 内阴影。这组样式从 data-table 过渡层复制而来：sticky 单元格必须实色，否则中间列会透出来。表头的 `after` 已用于列分隔线，所以 header 边缘改用 `before` 承载同样的 32px 内阴影（`tablePinnedHeaderStartEdgeClassName` / `tablePinnedHeaderEndEdgeClassName`）；早前把它叠在 1px 的 `after` 分隔线上，阴影宽度不足，实际渲染不出任何分界，表头看起来就像没有固定。边缘类只应加在 pinned 区域最外侧的叶列上，可用 `table.getStartVisibleLeafColumns()` / `table.getEndVisibleLeafColumns()` 取到。

落在接缝上的表头单元格还要摘掉列分隔线（`tablePinnedSeamHeaderCellClassName` = `after:hidden`）。接缝一共两处，都是某个单元格的**结束**边：pinned-start 区域的最后一列，以及 end 区域之前的那一列（只在有 end 固定时存在，即最后一个 center 列）。这两个单元格的 `after` 分隔线正好落在 32px 边缘阴影带里，2px 的竖线叠在阴影上会读成一枚「多余的刻痕」，尤其在固定区域跨两行表头时更明显。中间列与 pinned 区域内部的列分隔线保留，它们仍然是有效的列边界。

### 行固定

行固定的 sticky 要挂在**行**上，不能挂在 `<tbody>` 上。`getTopRows()` / `getCenterRows()` / `getBottomRows()` 仍然各渲染成一个独立的 `<tbody>`（顺序、脱离滚动区都靠它），但段本身不再 sticky：sticky 的 row group 在 Blink 里拿不到正确的重绘顺序，滚动的行会盖到固定段上，表现为段内露出细条状的别行文字。改成每行 `position: sticky` 后，固定行各有一层，和 data-table 的 `tr` 固定一致。

- 行高不是常量（`td` 的 `height` 只是下限，`py-2` 加行内按钮就会把 40px 撑到 49px），所以偏移是**实测**的：`usePinnedRowOffsets` 量每一行的高度并累加，顶部行写 `top: calc(var(--table-header-height, 0px) + 累计高度)`，底部行写 `bottom`；`ResizeObserver` 在内容变高时重算。累加值向下取整，宁可让两行重叠零点几像素，也不要留出发丝缝。
- `tablePinnedRowClassName` 给行加 `sticky z-20 bg-background`，并给每个单元格补 `relative z-20` + 实色背景：z-index 只写在 `<tr>` 上时，单元格没有自己的层叠上下文，中间行仍可能在它们之间露出来。层级要低于 sticky 表头（`z-30`）。
- 接缝阴影要**朝外**：`tablePinnedTopRowEdgeClassName` / `tablePinnedBottomRowEdgeClassName` 在边界行的 `td::after` 上挂 32px 的阴影带，和列固定同一套几何。把阴影画在单元格内部（`inset 0 -8px`）只会压暗自己最后一两像素，还要和行边框抢那一像素，等于看不见。
- 固定段边缘落在滚动行中间时，那一行会被裁掉上半截（`tr` 上没有 `box-shadow`，`tbody::after` 也不渲染，阴影只能挂在 `td` 上，所以裁切是硬边）——这是固定行共同的取舍，不是渲染错误；行固定示例里滚动到非整行高度就能看到。

## DnD

项目 Sortable controller 提供 column/row DnD 所需的生命周期：

- `onDragStart`
- `onDragMove`
- `onDragOver`
- `onDragEnd`
- `onDragCancel`
- `onChange`

列拖拽用 `useSortable({ axis: 'x' })`、行拖拽用 `useSortable({ axis: 'y' })`（`primitive/sortable`），组件不封装 DnD hook 也不内建任何落点限制：列可跨 pinned 区、可拆分组，行可跨父级、跨层级、跨固定区，全部默认放开。约束与落点语义都在示例 helper（`examples/_table-column-dnd.ts`、`examples/_table-row-dnd.ts`）里：`canReorderColumnIds` / `canReorderRows` 交给 `canDrop`，`zonesAfterDrop` / `pinningFrom` / `syncTreeZones` / `applyRowDrop` 负责分区、预览与父子重组。业务数据更新由调用方在 `onChange` / `onDrop` 中完成。

跨固定区的落点语义由调用方传给 `useSortable` 的 `reorderMode` 决定，默认 `'insert'`（ag-grid 语义）：active 插入 over 的位置，只有 active 归入 over 所在固定区；传 `'swap'` 时 active 与 over 直接交换位置，两者的固定归属也互换。预览顺序与固定归属用同一份计算，拖中跟手预览与松手结果一致。

换位发生在被拖列（行）的前缘越过目标列（行）的中线之后，也就是「盖住目标的一半」。前缘按主轴取：列场景看左右边，行场景看上下边。临界点只与目标自身有关，与被拖列宽度无关，因此拖过宽列和窄列的触发距离一致；命中目标随拖拽方向单向推进，拖拽过程中顺序不会来回跳变。

**实时预览（previewItems）**：拖拽中必须把 `useSortable().previewItems` 作为受控状态交给表格。若只在 `onChange` 里提交顺序，拖拽期间 DOM 顺序不变，FLIP `getMotionStyle` 算不出位移，表现就是「只有表头有反馈、表体不动，松手才整体跳变」。列场景把预览顺序作为 `state.columnOrder` 与 `state.columnPinning`（后者按 zone 拆分），行场景作为 `data` 与 `state.rowPinning`；`items` 始终保持「已提交顺序」，拖拽中不变，避免受控回流冲掉当前手势。`onChange` 才提交最终顺序。

约束判定由示例 helper 里的纯逻辑提供（不依赖 table 实例，也不从组件入口导出）：`canReorderColumnIds(order, metas, policy)` 校验分区与分组连续，`canReorderRows(metas, { activeId, overId, ... })` 只比较 active / over 两行的 parent、depth 与固定区归属（不能用整个序列的分组键，树形扁平序列里合法的根行交换会让子行位置整体偏移）。
示例中的「限制跨固定区 / 限制拆分分组 / 限制跨父级 / 限制跨层级」开关，就是在调用层按需把这些 `allowXxx` 传成 `false` 再交给 `canDrop`，演示用户真的需要约束时怎么加；组件本身不预设任何限制、也不提供约束 API。

**分组整组拖拽（group-dnd 示例）**：项目 Sortable 的 item 只能是单个 id，没有内置「拖一个分组就带走整组」的能力。示例在调用层把「块（block）」作为拖拽单元：分组块包含多个叶列（`identity = name + department`、`metrics = progress + level`），独立列块只含一个叶列。`items` / `previewItems` 都是块 id，拖拽中把块顺序展开成叶列顺序作为受控 `columnOrder`，表头表体一起重排。两个必须遵守的边界：

- **一个块一个把手**：分组块把 `getItemProps(blockId)` 绑在分组表头（`subHeaders.length > 0` 的那一行），组内叶表头不重复绑定；独立列绑在叶表头。若给同块多个元素绑 item，会有多个拖拽源且几何判定错乱。
- **同块共享 motion target**：块内所有叶列的表体单元格用同一个 `blockId` 调 `registerMotionTarget` / `getMotionStyle`，active 时整块一起弱化，跟手的 overlay 渲染分组表头 + 组内所有叶列的表头和单元格。这样整组被「拎起来」，原位置留下一块半透明的淡影，不会出现「标签在飘、表体空一块」。
- **原位占位要弱化，不要隐藏**：active 项的表体单元格用 `getMotionStyle` 的弱化样式（与表头同一块投影的 opacity），不要额外加 `visibility: hidden`。隐藏会让表体留出一整块白色空洞，看起来像数据丢了，而不是像被拎起来。

是否按分组整组拖拽由调用方的设置决定：关闭后块退化为六个独立叶列，行为与普通列排序一致；切换时用 `reflowBlockOrder` 按当前叶列位置重排新块，不重置顺序。示例的块模型与展开逻辑在 `examples/_table-group-dnd.ts`。

**跟手预览（overlay）必须渲染被拖对象的真实内容**：列场景用 `table.FlexRender` 渲染被拖列的表头 + 该列每一行的单元格（整列跟着鼠标飞），行场景渲染被拖行所有可见单元格（整行）。若只放一个带列名的文字标签，视觉上就是「一个标签在飘」，不像整列被拎起来。示例里的 `ColumnDragOverlay` / `RowDragOverlay`（`examples/_table-dnd-overlay.tsx`）是可复用的参考实现：宽度用 sortable 测得的真实渲染宽度（`getOverlayStyle()` 里的 `width`），不要用列定义 `size`——表格会按容器宽度放大列，两者不一致时浮层比原列窄，视觉位置就和命中判定对不上了；高度交给内容（`height: auto`），列/行顺序与静态表格共用 `FlexRender`，行预览按 `row.depth` 复刻缩进。

## Examples

React Primitive examples 位于组件目录的 `examples` 下，使用新 Table API 重现 apps 中的核心场景：

- `basic` 基础数据渲染
- `selection` 行选择：checkbox / radio、逐行禁选与提示文案、隐藏表头全选
- `filtering` `meta.filter` 筛选 Popover
- `sorting` 排序：默认三态箭头、`icon` 传对象或函数自定义、单列 / 多列切换（多列点击追加无需 Shift）
- `pagination` 前端分页：总数文案 + 页码 + 每页条数 + 快捷跳转
- `columns` 列显隐和顺序管理
- `visibility` 列显隐
- `ordering` 列顺序
- `dnd` Columns 面板 DnD 生命周期
- `group-dnd` 分组整组拖拽：分组作为块跟独立列交换，可切换为每列独立拖拽
- `virtual` 行虚拟化：`TableRoot` + `TableVirtualBody`，表头吸顶、表体只渲染可视行
- `header-grouping` 多行表头分组
- `expansion` hierarchical row expansion
- `grouping` TanStack grouping
- `column-pinning` logical start/end pinned columns
- `row-pinning` pinned rows
- `sizing` column sizing features
- `cell-editing` caller-owned cell draft：同一张表里 Input、Select、自定义组件三种编辑器
- `row-editing` caller-owned row draft：整行草稿，Input、Select、自定义分段控件混排
- `presentation` 展示状态：普通数据 / 空数据（body 里一行跨所有列）/ 加载覆盖层
- `ellipsis` 单元格省略：`meta.ellipsis` 截断为 `…` 并补 `title`，表头同样可省略；`{ title: false }` 只截断
- `css-variables` CSS 变量：在容器上覆盖行高、内边距、边框色、表头底色等
- `summary` 合计行：`TableFooter sticky` + 固定列合计单元格跟随 pin 偏移
- `tree` 树形数据：`children` + `getSubRows`，只展开第一层、点整行切换、按 depth 缩进
- `sticky` 页面级吸顶：`sticky.offsetHeader` 让出外层固定工具条
- `density` 密度：sm / md / lg 三档并列
- `scroll-to` 命令式滚动：`ref` 暴露 `TableRootHandle.scrollTo`，配 `onScrollChange`
- `appearance` 对齐与 hover：`meta.align` 整列对齐、`hoverable={false}` 关行 hover
- `border-striped` 边框与斑马纹：两个开关分别控制 `border` 与 `striped`
- `server-interaction` 服务端交互接入：受控 state + onXxxChange，回调里算出变化字段并 `console.log`

## 编辑

编辑态完全归调用方：Primitive 不内置编辑状态，也不改 TanStack 的 `data`。`cell-editing` 用 `{ id, field }` 记录当前在编辑哪个单元格，`row-editing` 用整行 draft。

- 单元格编辑器就是普通组件，契约只有三个：拿当前 `value`，自己调 `commit(next)` 或 `cancel()`。示例里 Input 用失焦/回车提交、Select 用选中即提交、自定义组合控件用焦点离开分组时提交——提交时机由编辑器自己定，表格只负责把值写回。
- 行编辑的编辑器只改 draft，提交时机统一压在 Save 上，所以 Input、Select、自定义分段控件可以混排在同一行，不用各自维护提交逻辑。
- 示例里的 `editors` 映射是推荐写法：列定义只认字段，编辑器按字段查表，加一种编辑器不用改列定义。

## 服务端模式

启用 pagination、sorting、filtering 或 grouping feature 后，服务端场景使用 TanStack 原生 `manualPagination`、`manualSorting`、`manualFiltering` 和 `manualGrouping`。请求、loading、error、data、rowCount 和 pageCount 由调用方管理。

纯客户端场景注册 TanStack 对应 row model 即可，`manualXxx` 保持默认 `false`。

`server-interaction` 示例集中演示**每种交互如何接后端**：把 sorting、columnFilters、columnPinning、columnVisibility、columnOrder、rowSelection、pagination 提升为受控 state，每项都传 `onXxxChange`。TanStack 的 updater 可能是函数，回调里先 `resolve(updater, prev)` 算出下一状态，再 diff 出本次变化的列 id（`sort` / `filter` / `pin` 按 state 里的 `id` 取，`select` 取勾选的行 id），在 `console.log('[server]', ...)` 处替换为后端请求并把返回数据写回表格。直接覆盖 `onXxxChange` 而不接回 state 会让前端交互失效，所以示例里本地也同步 `setXxx`，保证未接后端时仍可对照操作。右键菜单的 pin / 左右移动 / 显隐也会走各自的 `onColumnPinningChange` / `onColumnOrderChange` / `onColumnVisibilityChange`。

## 省略

列级开关是 `meta.ellipsis`（`@fex-design/react/primitive/table` 已声明 `ColumnMeta.ellipsis`），渲染器读到就给该列的表头和单元格传 `ellipsis`；手写行时直接用 `TableCell ellipsis` / `TableHead ellipsis`，读判断用 `getTableColumnEllipsis(column)`。

- 省略依赖**确定的列宽**：表格是 `table-fixed`，宽度来自 `TableColGroup` 的 `<col>`（`column.getSize()` 或 `columnDef.size`）。列宽是 `auto` 时单元格不会被压缩，也就永远不会溢出。
- 单元格和表头的截断都放在**内层块**上（`block overflow-hidden text-ellipsis whitespace-nowrap`），不给 `td` / `th` 加 `overflow: hidden`：pinned 单元格的边缘阴影是挂在 `after` / `before` 上的 32px 出界带，加在单元格上的 `overflow: hidden` 会把它一起裁掉。
- `TableCell ellipsis` 在内容是纯字符串/数字时自动补 `title`，hover 给出完整值；内容是 JSX（带标签、图标、按钮）时不猜，自己传 `title`。
- 排序/筛选控件和省略同时用时，表头文字能省略但控件不参与截断；要保证控件完整，把列宽留够或让 `TableHead` 直接收短标题。
- **`title` 可以关掉**：`meta.ellipsis: { title: false }`（或 `<TableCell ellipsis={{ title: false }}>`）只截断、不写 `title`。原生 `title` 的样式和延迟不可控，需要卡片式提示时关掉它，自己在 `cell` 里用项目 Tooltip 包内容——Tooltip 属业务表达，不进 Primitive。读这个开关用 `getTableColumnEllipsisTitle(column)`。

## 对齐

列级对齐是 `meta.align`，取值 `start` / `center` / `end`（逻辑方向，RTL 下自动镜像成右侧起排）。渲染器用 `getTableColumnAlignClassName(column)` 把它换算成 `text-start` / `text-center` / `text-end`，**表头和单元格加同一个类**，所以数字列右对齐时表头也右对齐。

- 单格特例用 `<TableCell align="end">` / `<TableHead align="center">`，与 `meta.align` 是同一份类表（`helpers/table-align.ts`）。两者同时存在时，显式 prop 排在后面，后者赢。
- 不提供 `meta.align: 'left' | 'right'`：`left/right` 在 RTL 下会指反，仓库里 pinned 也用 start/end，两套词混着用迟早写错。
- 对齐只是 `text-align`，不碰列宽、不碰 pinned。数字列要等宽数字自己再加 `tabular-nums`。

## 密度

`density="sm" | "md" | "lg"` 一次性写三个变量（行高、横向内边距、纵向内边距），token 表在 `@fex-design/core/table/density`，`md` 与改造前的硬编码值完全一致。渲染器只做「token → 容器变量」的映射（`getTableDensityVariables`），所以三档之外还想微调，直接覆盖单个变量即可，两者不冲突。

- 列宽不跟随密度：宽度来自 `TableColGroup` 的 `<col>`，密度只改行高和内边距。
- 密度切换不改 state，也不重建表头：变的是容器上的变量，TanStack instance 不受影响。
- 固定行、吸底表尾的偏移都读同一个 `--table-row-height`，切档后自动跟随；`--table-header-height` 是实测值，也会跟着重算。

## 合计行

表尾就是普通 `<tfoot>`，合计行用 `TableFooter` + `TableRow` + `TableCell` 拼（antd `Summary.Row` 的等价物），不新增 `Table.Summary.Cell` 这类第二套命名。

- `TableFooter sticky` 让表尾吸在滚动区底部。sticky 挂在**表尾行**上而不是 `<tfoot>` 上：行组（row group）的 sticky 在 Blink 里会被滚动行盖住，和行固定是同一个取舍；同时单元格底色改成不透明，否则滚动行会从半透明的表尾里透出来。
- 合计单元格的列宽不用另写：`TableColGroup` 已经声明每列宽度，只要按渲染顺序、同样的 `colSpan` 排，和表头就自动对齐。
- 固定列的合计单元格必须自己带偏移：`style={getTableColumnPinStyles(column)}` + `className={tablePinnedCellClassName}`（不透明底 + `sticky z-20`）。`TableFooter` 只负责语义容器，不会把整行拍平后再按列固定。
- 表尾行不参与 TanStack 的 row model：它不属于数据，不进排序/筛选/选择。

## 树形数据

树不是另一套 row model：`children` 字段 + `getSubRows` 交给 TanStack，展开态仍是 `expanded` state，缩进仍由 `getTableRowIndentStyle` 表达。

- `getSubRows: (row) => getTableSubRows(row)`：core helper 读 `children`（字段名可传第二个参数），没有子行时返回 `undefined`，叶子才不会出现展开按钮——返回空数组会让 `getCanExpand()` 变 `true`。
- 默认展开：`initialState: { expanded: true }` 展开全部；只想展开前一两层时用 `getTableExpandedRowIds(rows, { maxDepth: 2 })` 生成 id 集合。
- 点整行展开：`expanded: { expandRowByClick: true }`。行内按钮 / 链接 / 勾选框上的点击不会触发行展开（渲染层已做 target 过滤）。
- 缩进不给所有列：`getCellProps` 里挑展开列 + 首个数据列加 `getTableRowIndentStyle(cell.row, { size })`，其余列保持对齐；展开列要按最深层级留够宽度（`12 + depth * size + 28 + 12`）。
- 树形行 + 行拖拽同时用时，提交后要按重组后的树重新展平 `items`，否则下一次拖拽的几何判定按旧索引算。

## 页面级吸顶

`sticky` 是**页面级**吸顶：整页（或调用方自己的滚动容器）滚动时表头停在视口顶部，`offsetHeader` 让出 app 顶部固定条的高度，`offsetScroll` 让出底部固定条的高度（配 `TableFooter sticky`）。

- 一开 `sticky` 表格就**不再自建滚动视口**：CSS 里 `overflow-x: auto` 的祖先一定会把 `overflow-y` 也算成 `auto`，表头就只会相对那个容器吸顶，永远贴不到页面顶部。所以这时不渲染 `ScrollbarRoot`、`scroll.y` 不生效、`onScrollChange` 与 `ref.scrollTo` 也没有内部视口可用（滚动是页面的事）。
- 横向溢出交给外层：容器是 `overflow-visible`，表格的 `min-width` 仍然生效，需要横向滚动时由调用方在更外层提供滚动容器（同一个容器同时也是 sticky 的参照，表头照样吸顶）。
- 偏移通过容器上的 `--table-sticky-offset` / `--table-sticky-scroll-offset` 传给 `thead` 与吸底表尾，所以要清掉 header 的 `top-0`，不要再在 `TableHead` 上写 `top-*`。
- 和行固定一起用时，固定行的 `top` 是 `calc(var(--table-header-height) + 累计高度)`，`--table-header-height` 由实测得到，不含 `offsetHeader`；页面级 sticky 下固定行只相对表格自身定位，不要指望它们跟着表头一起吸到页面顶部。

## 命令式滚动

`TableRoot` 的 `ref` 暴露 `TableRootHandle`，只提供命令式滚动方法，不泄漏内部滚动视口：

```tsx
const rootRef = useRef<TableRootHandle>(null)

<TableRoot ref={rootRef} scroll={{ y: 240 }}>…</TableRoot>

rootRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
```

- 按钮可以放在表格外面：翻页回顶、点通知定位到某行都不需要把控件塞进表头，也不需要给表格再加一层包装。
- 滚动位置从 `onScrollChange({ top, left, max })` 读，`max` 是可滚最大距离（`scrollHeight - clientHeight`），触底判断 `max - top < 余量`。
- 滚到边界传有限大数（如 `top: Number.MAX_SAFE_INTEGER` / `left: Number.MAX_SAFE_INTEGER`），浏览器会 clamp 到实际可滚距离；不要用 `Infinity`，Chromium 会把它当成 0。
- 页面级 `sticky` 下表格不自建视口，`scrollTo` 是空操作，滚动交给页面。
- `scroll.x` 只是 `min-width` 下限：**内容不比容器宽时 `scrollLeft` 永远是 0**，"滚到最右列"没有可滚距离，不是 ref 失效。
- 虚拟化时行位置**不能**用 `scrollTo({ top: index * 行高 })`：可视区间由 virtualizer 接管，直接改 `scrollTop` 会被下一帧纠正。用 `TableVirtualBody` 的 `ref.scrollToIndex(index, { align })`。

## 行 hover

行 hover 底色读 `--table-row-hover-background`，默认值是 `muted-background` 与 50% 透明混合（与改造前一致）。`TableRoot hoverable={false}` 把这个变量写成 `transparent`，**不删**行上的 hover class：删掉会改变它与 `data-[state=selected]` / `has-aria-expanded` 的优先级关系，选中行在 hover 时反而可能丢底色。想换一种 hover 色就直接覆盖变量，不用关开关。

## CSS 变量

外观值全部读 `var(--table-…, 默认值)`，默认值等于改造前的硬编码值，所以在容器上不设变量时视觉没有任何变化。变量写在 `TableRoot` 的 `containerClassName` 上（`[--table-row-height:3rem]`）：`className` 落在 `<table>` 上，容器的圆角与边框读不到它；写在容器上则表头、单元格、斑马纹、空态都能继承。

| 变量                           | 默认值                      | 作用点                          |
| ------------------------------ | --------------------------- | ------------------------------- |
| `--table-radius`               | `var(--radius-md)`          | 容器圆角                        |
| `--table-row-height`           | `2.5rem`                    | `th` / `td` 高度                |
| `--table-cell-padding-x`       | `0.75rem`                   | 单元格左右内边距                |
| `--table-cell-padding-y`       | `0.5rem`                    | 单元格上下内边距                |
| `--table-border-color`         | `var(--border)`             | 容器边框、单元格边框、表头底边  |
| `--table-header-background`    | `var(--muted-background)`   | 表头与 pinned 表头底色          |
| `--table-striped-background`   | `muted-background` 35% 混合 | `striped` 的偶数行底色          |
| `--table-row-hover-background` | `muted-background` 50% 混合 | 行 hover 底色（`hoverable`）    |
| `--table-empty-height`         | `8rem`                      | 空态行的居中留白高度            |
| `--table-sticky-offset`        | `0px`                       | 页面级 sticky 下 `thead` 的 top |
| `--table-sticky-scroll-offset` | `0px`                       | 吸底表尾的 bottom 让位          |

`--table-header-height` 不在表里：它是 `useTableHeaderOffset` 实测后写回滚动根节点的内部值（吸顶表头高度），会被覆盖掉，不要手动设置。后两个变量由 `TableRoot.sticky` 的 `offsetHeader` / `offsetScroll` 写入，也不用手写。

## 注意事项

- 可变数据必须提供稳定的 `getRowId`。
- Primitive 不自动插入 selection、expand 或 actions 列。
- Primitive 不自动插入空态行：只有调用方知道列数（以及 selection / expand 列占不占位置），空态用 `TableRow` + `TableCell colSpan` 自己渲染一行，别在容器上挂一块表外内容；居中留白用 `@fex-design/components-styles/table` 的 `tableEmptyClassName`（挂在内层块上，单元格的 `h-10` / `py-2` 会盖掉它自己的高度）。
- Primitive 不修改业务 data，不执行 row DnD 的数组移动。
- Primitive 不直接发起服务端请求。
- Primitive 不在功能组件中使用原生 button 替代仓库 Button。
- 可拖拽列和行使用项目 Sortable，拖拽 policy 必须校验 pinned、group、层级和当前 row model。

## 列宽和右键菜单

`TableColumnResizeHandle` 连接 TanStack column sizing。它只叠加在表头原有的 `after` 分隔线上，提供透明命中区和 `ew-resize`（`<-->`）光标反馈，不绘制第二条分隔线。支持 resize、双击 auto-size 和 resizing 状态；双击走 `@fex-design/core/table/column-auto-size` 的 `autoSizeColumns`（量表头 + 当前行模型文本，加 padding 后 clamp 到 `minSize`/`maxSize` 再 `setSize`），可传 `autoSizeOptions` 或 `onDoubleClickAutoSize` 覆盖；未注册 sizing 时安静返回 `null`；未注册 `columnResizingFeature` 时会安静返回 `null`，所以公共表格 helper 可以在所有示例里统一渲染它。`columnResizeMode: 'onChange'` 在拖动中更新尺寸，`'onEnd'` 只在松手后提交；后者拖动中会用 `columnResizing.deltaPercentage` 显示从表头贯穿到表体底部的临时参考线和目标宽度气泡，避免"拖了但看不出变化"，松手后随状态重置一起消失。

表格若用 `colgroup` 声明列宽，必须读 `column.getSize()`（或兼容回退），不能读 `columnDef.size`——后者始终是初始值，`onChange` 模式下会导致手柄在动、列宽却不动。

`TableColumnContextMenu` 内置 Sort 子菜单（无排序 / 升序 / 降序，当前项禁用并打勾，图标与 `TableColumnSortButton` 一致）、Pin column 子菜单（No Pin / Pin Left / Pin Right，当前项禁用并打勾）、左移、右移、列显隐嵌套菜单、Autosize、reset size 和 reset columns。Autosize 默认直接调用 core 的 `autoSizeColumns` / `autoSizeAllColumns`，需要自定义测量时用 `autoSizeOptions`（字体、padding、min/max、自定义 `measure`）或 `onAutosizeColumn` / `onAutosizeAll` 覆盖。列显隐菜单使用 Checkbox Primitive，判定和写回走 core 的 `column-visibility-model`（`isColumnVisible` / `canToggleVisibility` / `toggleColumnVisibility`），与 `TableColumnsPanel` 共用同一份逻辑；左移和右移遵循 pinned 区域及分组连续规则。`items` 可以只保留需要的内置项，也可以传入 `{ key, render }` 自定义菜单项。自定义项直接组合现有 Menu Primitive，因此可以复用菜单的 disabled、分隔线和自定义内容能力。`trigger` 传 ReactNode 时渲染为 ⋮ 按钮（默认）；传渲染函数时由调用方渲染触发元素——示例把触发 props 克隆到整个表头单元上，右键任意位置的表头都能打开菜单。

## 拖拽生命周期

项目 Sortable 提供 `onDragStart`、`onDragMove`、`onDragOver`、`onDragEnd`、`onDragCancel` 和 `onChange`。Table 的 column/row DnD 复用这些回调并在 drop 前执行 pinned、group、row hierarchy 和当前 row model 约束。

### 列：分组与固定的排序规则

- **分组**：默认自由拆分。需要保持分组连续时传 `allowGroupSplitting: false`，status 插到 Identity 组内才会被拒绝；示例用「限制拆分分组」开关演示这一点。
- **固定**：默认自由跨区。需要限制时传 `allowPinnedCrossing: false`，列才只能在 start / center / end 各自区域内重排；顺序由 `columnPinning.start/end` 和 `columnOrder` 共同决定，落点时一起更新。跨区落点语义见 `crossZoneMode`。
- **分组 + 固定**：组可以横跨固定区与滚动区（示例里 Identity 的 name 固定左侧、department 留在中间），组头在两段各渲染一次；只有显式开启分组限制时，同组在两侧出现才需要按组连续规则校验。

表头本身也能拖：`useSortable` 的 `getItemProps` 绑定到 `TableHead`，`getMotionStyle` + `registerMotionTarget` 绑定到 `TableCell`，active 列的单元格由 `getMotionStyle` 弱化（原位留半透明淡影，不隐藏）；表头与表体都按预览顺序重排，因此一起移动。`RenderTable` 的 `getHeaderProps` / `getCellProps` 负责与固定列样式合并。树形行提交后，Sortable 的 `items` 要按重组后的树重新展平为 top → center → bottom，否则下一次拖拽的几何判定会按错误索引计算落点。

### 行：分组与固定的排序规则

- **分组**：默认可跨父级、跨层级。需要限制时传 `allowCrossParent: false` / `allowCrossLevel: false`，子行才不能拖到别的组下、父行才不能拖进别的组；示例默认勾这两项，因为跨父子要业务自己重组 `rows` 数据。
- **固定**：默认可跨 top / center / bottom。需要限制时传 `allowPinnedCrossing: false`，固定行才只在自己区域里排序；跨区落点语义见 `crossZoneMode`。
- **分组 + 固定**：固定行先由 `rowPinning` 抽出，再在各自区域内按当前顺序排列；落点同时更新数据顺序与 `rowPinning` 数组，`swap` 模式下被拖行与落点行连同各自子行一起换区。
