# Sortable

## 导入

```ts
import {
  SortableRoot,
  SortableItem,
  SortableHandle,
  SortableOverlay,
  SortableRegion,
  useSortable,
  arrayMove,
  moveSortableItems,
  sortableIndex,
} from '@fex-design/react/primitive/sortable'
```

## 部件

| 部件              | 元素               | 说明                                                    |
| ----------------- | ------------------ | ------------------------------------------------------- |
| `SortableRoot`    | `div`              | 容器；提供上下文、注册默认区域、持有状态。              |
| `SortableItem`    | `div`              | 注册元素、绑定 pointerdown、写入拖拽几何。              |
| `SortableHandle`  | Primitive `Button` | 拖拽把手，只输出 `data-sortable-handle`。               |
| `SortableOverlay` | `div`（就地渲染）  | 浮层预览；就地渲染在 Root 内以继承变量，几何来自 core。 |
| `SortableRegion`  | `div`              | 同一根下的额外容器。                                    |

## SortableRoot 属性

| 名称          | 类型                                | 默认值             | 必填 | 说明                                         |
| ------------- | ----------------------------------- | ------------------ | ---- | -------------------------------------------- |
| `items`       | `SortableItems`                     | -                  | 是   | 单容器数组或容器 record。                    |
| `axis`        | `'x' \| 'y'`                        | `undefined`        | 否   | 判断换位的主轴。                             |
| `containerId` | `string`                            | `'default'`        | 否   | 根区域的容器 id。                            |
| `activation`  | `('item' \| 'handle')[]`            | `['item']`         | 否   | 允许起拖的区域集合。                         |
| `disabled`    | `boolean \| SortableId[]`           | `undefined`        | 否   | 禁用全部或指定项。                           |
| `animation`   | `SortableMotionOptions`             | core 默认（250ms） | 否   | FLIP 动画参数。                              |
| `canDrop`     | `(context) => boolean`              | -                  | 否   | 否决预览或放置。                             |
| `children`    | `ReactNode \| (state) => ReactNode` | -                  | 否   | render prop 参数为 `{ items }`（实时顺序）。 |

| 事件           | 载荷                      | 说明                                             |
| -------------- | ------------------------- | ------------------------------------------------ |
| `onChange`     | `items`                   | 提交顺序，仅在真的变化时触发。                   |
| `onDragStart`  | `SortableDragStartEvent`  | 越过激活阈值后触发一次。                         |
| `onDragMove`   | `SortableDragMoveEvent`   | 每次 pointermove 触发。                          |
| `onDragOver`   | `SortableDragOverEvent`   | over 目标变化时触发。                            |
| `onDrop`       | `SortableDropEvent`       | 有效放置时触发一次。                             |
| `onDragEnd`    | `SortableDragEndEvent`    | 每次手势结束触发一次，`dropped` 表示结果。       |
| `onDragCancel` | `SortableDragCancelEvent` | Escape、pointercancel 或 `cancelDrag()` 时触发。 |

## SortableItem 属性

| 名称          | 类型                                | 默认值      | 必填 | 说明                                                                               |
| ------------- | ----------------------------------- | ----------- | ---- | ---------------------------------------------------------------------------------- |
| `id`          | `SortableId`                        | -           | 是   | item id，必须存在于 `items`。                                                      |
| `containerId` | `string`                            | `'default'` | 否   | item 所在容器。                                                                    |
| `children`    | `ReactNode \| (state) => ReactNode` | -           | 否   | 内容或 render prop，参数为 `{ props, state }`；`state` 为 `{ active, dragging }`。 |

## SortableHandle 属性

继承 `ButtonProps`（`variant`、`color`、`disabled`、`className`、`style`、`aria-label`、`children`）；默认 `variant="text"`、`type="button"`，始终输出 `data-sortable-handle`。把手放在内容的哪个位置（行首、行中、行尾或任意嵌套层）完全由你决定，组件不预设位置。

## SortableOverlay 属性

| 名称        | 类型                                  | 默认值 | 必填 | 说明                                                        |
| ----------- | ------------------------------------- | ------ | ---- | ----------------------------------------------------------- |
| `container` | `Element \| DocumentFragment \| null` | -      | 否   | 挂载容器；不传则就地渲染在 Root 内，以继承 CSS 变量与主题。 |
| `children`  | `ReactNode \| (state) => ReactNode`   | -      | 是   | 浮层内容，参数为 `{ activeId, style }`。                    |

## SortableRegion 属性

| 名称          | 类型        | 默认值 | 必填 | 说明                            |
| ------------- | ----------- | ------ | ---- | ------------------------------- |
| `containerId` | `string`    | -      | 是   | 容器键，需与 `items` 的键一致。 |
| `children`    | `ReactNode` | -      | 否   | 区域内容。                      |

区域可以互相嵌套：一个节点的行放进上层容器，它自己的子容器放在这一行下面，就得到一棵可排序的树——每层一个容器，节点连同子树一起换位置。示例见「树形排序」。

## 事件载荷

```ts
interface SortableDragLocation {
  id: SortableId
  containerId: string
  index: number
}

interface SortableDropEvent<TItems> {
  active: SortableDragLocation
  over: SortableDragLocation
  items: TItems
  previewItems: TItems
  delta: { x: number; y: number }
  nativeEvent?: Event
}
```

`index` 是 `items` 中的位置；拖拽中的结果看 `previewItems`，提交后的结果看 `onChange`。

## 辅助函数

| 函数                                 | 说明                                          |
| ------------------------------------ | --------------------------------------------- |
| `arrayMove(array, from, to)`         | 纯数组移动，支持负数索引。                    |
| `moveSortableItems(items, from, to)` | 数组或 record 进、同形态出，支持跨容器。      |
| `sortableIndex(items, id)`           | 返回 `{ id, containerId, index }` 或 `null`。 |

## useSortable

```ts
const sortable = useSortable({ items, axis: 'x', onChange: setOrder })
```

| 成员                   | 说明                                |
| ---------------------- | ----------------------------------- |
| `previewItems`         | 拖拽中的实时顺序。                  |
| `getContainerProps`    | 容器元素的属性。                    |
| `getItemProps`         | item 元素的属性。                   |
| `getItemState`         | 某个 id 的 `{ active, dragging }`。 |
| `getHandleProps`       | 外置把手的属性。                    |
| `getItemStyle`         | item 的拖拽几何样式。               |
| `getMotionStyle`       | item 的 FLIP 动画样式。             |
| `getOverlayStyle`      | 自定义浮层的样式。                  |
| `registerMotionTarget` | 注册参与 FLIP 的元素。              |
| `cancelDrag`           | 取消当前手势。                      |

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

## CSS 变量

| 变量                             | 说明                       |
| -------------------------------- | -------------------------- |
| --sortable-item-radius           | Item 与 Overlay 的圆角。   |
| --sortable-item-border-color     | Item 与 Overlay 的边框色。 |
| --sortable-item-background       | Item 与 Overlay 的背景色。 |
| --sortable-item-hover-background | Item 悬停背景色。          |
| --sortable-item-color            | Item 与 Overlay 的文字色。 |
