# Solid Primitive Sortable

用指针拖动改变列表、看板或容器内条目顺序的原子部件。排序状态由 `@fex-design/core/sortable` 持有，调用方通过 `items` 与 `onChange` 持有数据源。

## 导入

从 `@fex-design/solid/primitive/sortable` 导入 `SortableRoot`、`SortableItem`、`SortableHandle`、`SortableOverlay`、`SortableRegion`、`createSortable`、`arrayMove`、`moveSortableItems` 和 `sortableIndex`。

## 部件

- `SortableRoot` 渲染 `div`，提供 context 并持有状态。
- `SortableItem` 渲染 `div`，注册元素并绑定 pointerdown。
- `SortableHandle` 渲染 primitive `Button`，默认 `variant="text"`，并输出 `data-sortable-handle`。把手放在内容的哪个位置（行首、行中、行尾或任意嵌套层）完全由你决定，组件不预设位置。
- `SortableOverlay` 默认就地渲染在 Root 内，与 `SortableItem` 共享同一继承链，所以 Root 上的 CSS 变量与主题对浮层同样生效；传 `container` 才挂到指定节点。位置、尺寸与位移仍由 core 给出。
- `SortableRegion` 在同一个 Root 下提供额外容器，用于跨容器拖拽。

所有部件都透传原生属性并合并 `class` / `style`；core 的几何样式最后应用并优先生效。

## API

`SortableRoot` 接收 `items`（必填）、`axis`、`activation`、`disabled`、`animation`、`canDrop`、`containerId` 和 `class`，回调为 `onChange`、`onDragStart`、`onDragMove`、`onDragOver`、`onDrop`、`onDragEnd`、`onDragCancel`。`children` 可以是 JSX，也可以是渲染函数 `(state: { items }) => JSX.Element`，参数给出拖拽中的实时顺序。

`SortableItem` 接收 `id`（必填）、`containerId`、`class`、`style`，children 可用渲染函数 `({ props, state }) => JSX`，`state` 为 `{ active, dragging }`。`SortableHandle` 继承 `ButtonProps`（`variant`、`color`、`type`、`disabled`、`aria-label`、`children`）。`SortableOverlay` 接收 `container`、`class`、`style`，children 可用渲染函数并拿到 `{ activeId, style }`。`SortableRegion` 接收 `containerId` 与 `class`。

`activation` 是允许集合：`['item']`（默认）、`['handle']`、`['handle', 'item']`。`axis="x"` 按 LTR 几何计算，RTL 容器请使用纵向轴。

## 事件与辅助函数

`onChange` 仅在顺序真正改变时触发。拖拽事件携带 `active`、`over`、`items`、`previewItems`、`delta`、`nativeEvent`，其中 `index` 是数据源顺序中的位置。`onDragCancel` 是排他路径，不会同时触发 `onDragEnd`。

`arrayMove(array, from, to)`、`moveSortableItems(items, active, over)`、`sortableIndex(items, id)` 供在 `onDrop` 回调里生成新顺序。

## 容器嵌套

`SortableRegion` 可以互相嵌套：一个节点的行放在上层容器里，它自己的子容器紧跟在行下面，就得到一棵可排序的树——每层一个容器，节点连同子树一起换位置。示例见「树形排序」。

## 自定义 DOM

`createSortable(options)` 返回同一套控制器绑定（`previewItems`、`getContainerProps`、`getItemProps`、`getHandleProps`、`getItemStyle`、`getMotionStyle`、`getOverlayStyle`、`registerMotionTarget`、`cancelDrag`），用于手写结构。控制器依赖真实元素的 `getBoundingClientRect`，不能在无 DOM 环境运行。

## id 与数据主键

`items` 里存的是 id，不是业务对象：Sortable 只负责顺序，不读取、不缓存、也不转换条目内容。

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

想改哪个部件就给哪个部件传 `class` / `style`；间距、高度和内边距属于布局。在 `SortableRoot` 上设置 `--sortable-item-background`、`--sortable-item-hover-background`、`--sortable-item-border-color`、`--sortable-item-color`、`--sortable-item-radius`，可统一 Item 与 Overlay 的视觉主题。

## 无障碍

`SortableHandle` 是按钮，务必提供 `aria-label`。core 只处理指针事件；若需要键盘调整顺序，请自行提供键盘替代操作。
