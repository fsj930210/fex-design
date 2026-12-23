# Angular Primitive SortableRoot

用指针拖动改变列表、看板或容器内条目顺序的原子部件。排序状态由 `@fex-design/core/sortable` 持有，调用方通过 `items` 输入与 `itemsChange` 输出持有数据源。

## 导入

从 `@fex-design/angular/primitive/sortable` 导入 `SortableRoot`、`SortableItem`、`SortableHandle`、`SortableOverlay`、`SortableRegion`、`useSortable`、`SORTABLE_CONTEXT`、`arrayMove`、`moveSortableItems` 和 `sortableIndex`。

## 指令

部件是属性指令，不是包装组件：

- `div[sortable]`（`SortableRoot`，`exportAs: 'sortable'`）提供 context 并持有状态。
- `[sortableItem]`（`SortableItem`）注册元素并绑定 pointerdown，属性值即条目 id。
- `button[sortableHandle]`（`SortableHandle`）给原生 `button` 加上 `data-sortable-handle` 与共享把手样式。把手放在内容的哪个位置（行首、行中、行尾或任意嵌套层）完全由你决定，组件不预设位置。
- `[sortableOverlay]`（`SortableOverlay`）默认就地渲染在 Root 内，与 `SortableItem` 共享同一继承链，所以 Root 上的 CSS 变量与主题对浮层同样生效；传 `container` 才把宿主移动到指定节点。位置、尺寸与位移仍由 core 给出。
- `[sortableRegion]`（`SortableRegion`）在同一个根下提供额外容器用于跨容器拖拽，属性值即容器 id。

宿主 `class` / `style` 通过 `createHostClassName` 合并；core 的几何样式最后应用并优先生效。

## API

`SortableRoot` 输入：`items`（必填）、`containerId`、`axis`、`activation`、`disabled`、`animation`、`canDrop`、`class`。输出：`itemsChange`、`dragStart`、`dragMove`、`dragOver`、`drop`、`dragEnd`、`dragCancel`。

Angular 没有 render prop 或作用域插槽：通过根引用上的 `previewItemsOf(containerId?)` 读取拖拽中的实时顺序，例如 `@for (id of root.previewItemsOf(); track id)`。根还暴露 `snapshot()`、`stateOf(id)` 与 `getOverlayStyle()` 供模板使用。

`SortableItem` 接收 `sortableItem`（条目 id）、`containerId` 和 `class`；`SortableRegion` 接收 `sortableRegion`（容器 id）和 `class`。`SortableHandle` 在原生 `button` 上接收 `class`，`type` 与 `aria-label` 由调用方自行提供。`SortableOverlay` 接收 `class` 与 `container`（挂载节点，默认就地渲染），并透传其内容；`activeId` 是当前拖拽项，可直接在模板里读取。

`activation` 是允许集合：`['item']`（默认）、`['handle']`、`['handle', 'item']`。`axis="x"` 按 LTR 几何计算，RTL 容器请使用纵向轴。

## 事件与辅助函数

`itemsChange` 仅在顺序真正改变时触发。拖拽事件携带 `active`、`over`、`items`、`previewItems`、`delta`、`nativeEvent`，其中 `index` 是数据源顺序中的位置。`dragCancel` 是排他路径，不会同时触发 `dragEnd`。

`arrayMove(array, from, to)`、`moveSortableItems(items, active, over)`、`sortableIndex(items, id)` 供在 `drop` 回调里生成新顺序。

## 容器嵌套

`SortableRegion` 可以互相嵌套：一个节点的行放在上层容器里，它自己的子容器紧跟在行下面，就得到一棵可排序的树——每层一个容器，节点连同子树一起换位置。示例见「树形排序」。

## 自定义 DOM

`useSortable(getOptions, containerId)` 返回同一套控制器绑定（`containerId`、`snapshot`、`previewItems`、`syncOptions`、`startDrag`、`registerContainer`、`registerItem`、`registerHandle`、`getItemStyle`、`getItemState`、`getOverlayStyle`、`registerMotionTarget`、`cancelDrag`、`destroy`），用于手写指令。控制器依赖真实元素的 `getBoundingClientRect`，不能在无 DOM 环境运行。

## id 与数据主键

`items` 里存的是 id，不是业务对象：SortableRoot 只负责顺序，不读取、不缓存、也不转换条目内容。

id 是这一项在你数据里的**稳定唯一键**，必须同时满足：

- 同一份 `items` 内唯一：重复 id 会让两项共用一份位置与动画；
- 跨渲染稳定：同一条记录每次渲染都要算出同一个字符串；
- 与顺序无关：不能用 index，也不能用渲染时现算的随机值，否则换位后同一项会被当成新项。

它不需要是业务数据里本来就叫 `id` 的字段，订单号、编码、数据库主键、uuid 都可以。数据里没有任何唯一字段时，在数据创建时生成一次并存进数据（例如 `crypto.randomUUID()`），不要在渲染过程中现生成。

```ts
// 直接用业务唯一字段当 id，不需要给数据加字段
const items = rows.map((row) => row.sku)
const rowOf = (id: string) => rows.find((row) => row.sku === id)!
```

## 样式

想改哪个指令宿主就给哪个传 `class` / `style`；间距、高度和内边距属于布局。在根上设置 `--sortable-item-background`、`--sortable-item-hover-background`、`--sortable-item-border-color`、`--sortable-item-color`、`--sortable-item-radius`，可统一 Item 与 Overlay 的视觉主题。

## 无障碍

`SortableHandle` 挂在原生 `button` 上，务必提供 `type` 与 `aria-label`。core 只处理指针事件；若需要键盘调整顺序，请自行提供键盘替代操作。
