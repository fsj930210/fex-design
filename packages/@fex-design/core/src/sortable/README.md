# Sortable 设计文档

## 组件定位

`sortable` 是 drag 系列里的排序内核，负责把指针拖拽过程转换成稳定、可复用的排序状态和最终数据结果。

它不依赖 React、Vue、Solid、Svelte 或 Angular，也不直接操作组件树。各框架 adapter 只负责：

- 注册真实 DOM 元素和容器；
- 在用户事件里调用 controller action；
- 订阅 core store 快照来刷新视图；
- 把 core 计算出的样式绑定到 item 和 overlay。

## 设计目标

- **事件驱动**：拖拽开始、移动、结束、取消都由明确 action 触发，不通过 watch/effect 监听业务状态再补逻辑。
- **跨框架一致**：排序命中、占位、动画、数据恢复规则、事件次数与顺序全部在 core 中完成。
- **低重复渲染**：core store 只在 snapshot 语义变化时通知 adapter。
- **数据形态稳定**：输入是数组时输出数组；输入是 record 时输出 record，不让 adapter 自己猜结构。
- **可扩展**：网格排序、键盘排序、禁用项、Tree DnD 可以在命中策略和 action 层扩展。

## 核心模块

| 文件                                          | 职责                                              |
| --------------------------------------------- | ------------------------------------------------- |
| `create-sortable-controller.ts`               | 唯一状态入口：action、事件派发、快照              |
| `drop-target.ts`                              | 落点解析：前缘越中线判定与预览顺序推导            |
| `layout.ts` / `element-rect.ts`               | 拖拽开始时冻结的布局快照与稳定矩形                |
| `geometry.ts`                                 | 纯几何计算：矩形换算、主轴中心/前后沿、点位命中   |
| `events.ts`                                   | 事件负载构造                                      |
| `styles.ts`                                   | item / motion / overlay 样式                      |
| `pointer.ts`                                  | 指针会话：window 上的 move/up/cancel 与 Escape    |
| `handle.ts`                                   | handle 判定：注册表 + `data-sortable-handle` 兜底 |
| `containers.ts` / `array-move.ts` / `move.ts` | 数据形态归一、恢复、移动                          |
| `motion.ts`                                   | FLIP 位移动画                                     |

### `createSortableController`

controller 是唯一的状态入口，外部只能通过 action 改变拖拽状态：

- `startPointerDrag`：记录 active item、容器、指针起点与初始矩形；同时负责 `disabled`、`activation` 判定。
- `updatePointer`：更新指针偏移，计算 overlay、碰撞、预览顺序，并派发 move/over。
- `endPointerDrag`：校验 `canDrop`，提交排序结果并派发 change/drop/end。
- `cancelPointerDrag`：取消拖拽、回滚预览并派发 cancel。
- `updateOptions`：更新 items、axis、reorderMode 等 options，不重建 controller。

`reorderMode` 决定落点顺序：`insert`（默认）把 active 取出后插入 over 位置、其余顺移；`swap` 让 active 与 over 互换位置。跨容器时 `swap` 回退为插入，因为插入点可能没有对应的 over 元素。
- `registerItem` / `registerContainer` / `registerHandle` / `registerMotionTarget`：元素注册，返回清理函数。

adapter 不应绕过这些 action 直接修改内部状态。

### 落点判定

命中判定用**前缘越中线**：被拖项顺着拖拽方向的前缘越过某个目标的中线，才算到达那个目标。前缘按**主轴**取：横向排序看左右边，竖向排序（行）看上下边。落点只在拖拽方向上找：向左拖只看左边的列，向右拖只看右边的列。

- **临界点唯一**：每个目标只有一个临界点（它的中线），不像重叠比例那样随目标宽度变化。宽列不再比窄列更晚触发。
- **判定单调**：命中目标随拖拽方向单向推进，不会先命中又丢失。重叠比例是非单调的——被拖列经过目标时覆盖率先升后降，落点会反复丢失又找回，表现为来回疯狂交换。
- **触发不迟**：前缘越中线恰好是「盖住目标的一半」，比「中心越过」（整列盖住目标才触发）早，与用户看到的「已经压过去了」一致。
- **几何稳定**：判定只读拖拽开始时冻结的布局。换位动画期间元素带着位移补偿，实时矩形会漂移上百像素，用它判定就会在临界点来回横跳。
- **结果是纯函数**：预览顺序由「已提交顺序 + 冻结布局 + 指针位移」推导，不在上一份预览上叠加。指针来回移动时顺序跟着来回，不会自我放大。

预览顺序与 `over` 来自同一次解析，两者始终描述同一个状态；`canDrop` 拒绝时整份落点一起回退到已提交顺序，不会停在上一帧那个已经失效的落点上（否则用户看到的是「跟别的列换了」）。

### 事件契约

所有业务事件都在 core 触发，adapter 只转发。顺序与次数是跨框架一致性的一部分：

| 事件           | 时机                                     | 次数                |
| -------------- | ---------------------------------------- | ------------------- |
| `onDragStart`  | 越过 4px 激活阈值、进入 dragging         | 1                   |
| `onDragMove`   | 每次 pointermove（payload 已含最新预览） | 每次移动            |
| `onDragOver`   | `overId` 或 `overContainerId` 变化       | 目标变化时          |
| `onChange`     | 提交且顺序真的变化                       | 0 或 1              |
| `onDrop`       | 有效放置（`over` 非空且 `canDrop` 通过） | 0 或 1              |
| `onDragEnd`    | 手势正常结束，`dropped` 标明结果         | 1                   |
| `onDragCancel` | Escape / pointercancel / 主动取消        | 1，且不触发其余事件 |

`active` / `over` 的 `index` 按**数据源顺序**计算：同容器时是 `over` 项当前索引，跨容器时是
`active` 在目标数据源中的插入索引，所以 `arrayMove(items, active.index, over.index)` 与
`moveSortableItems(items, active, over)` 能直接得到拖拽后的顺序。预览顺序在 `previewItems` 中，
`onChange` 给出提交后的数据。

### 激活区域（`activation`）

`activation` 是允许集合而不是优先级列表：

- `['item']`（默认）：item 区域内任何位置都能起拖，包含其内部 handle；
- `['handle']`：只有注册到该 item 的 handle 才能起拖；
- `['handle', 'item']`：等价于 `['item']`，只有 handle 被 portal 到 item 之外时才需要。

handle 判定以 `registerHandle` 注册表为准，命中不到时退回 `data-sortable-handle` 选择器，
这样内联 handle 不必注册、外置 handle 也不会误判。

### 指针会话

`startPointerSession(controller)` 负责 window 上的 `pointermove` / `pointerup` / `pointercancel`
与 Escape，五个框架共用同一份实现。handle 与 item 同时监听 pointerdown 时，由 controller
按“已有会话直接返回 false”去重。

## DOM 与样式职责

core 只保存 DOM rect 快照和计算结果，不直接渲染 DOM。

adapter 必须绑定：

- `getItemStyle(id)`：拖拽中原 item 的半透明占位与过渡样式（几何固定，避免布局塌陷）；
- `getMotionStyle(id)`：非 active item 的 FLIP 位移动画；
- `getOverlayStyle()`：只包含 position/top/left/width/height/transform/pointerEvents/zIndex/willChange。

overlay 的背景、边框、阴影、圆角等视觉样式属于 `@fex-design/components-styles/sortable`，
不要写回 core，避免出现两处样式源。

## Options 更新原则

框架层必须保持 controller 稳定，不要因为 props 或 signal 变化重建实例。

正确方式：

- 用户事件发生前，把最新 options 同步给 controller（Vue/Solid 用 options getter，Svelte 用 action update，Angular 在 pointerdown 前同步）；
- 或在 render/action update 阶段对 options 做浅比较后调用 `controller.updateOptions(options)`；
- 不使用 `useEffect`、`watch`、`createEffect`、`$effect` 专门监听 options 再更新 controller。

拖拽过程中 `updateOptions` 会冻结 `sourceItems` / `previewItems`，避免受控回流把当前手势中的顺序冲掉。

## 公开辅助函数

- `arrayMove(array, from, to)`：与 dnd-kit 同名同签名，含负数索引；
- `moveSortableItems(items, from, to)`：保持输入形态（数组→数组、record→record），支持多容器；
- `sortableIndex(items, id)`：返回 `{ id, containerId, index }`，找不到返回 `null`。

`containers.ts` 内部另有 `swapSortableItems`（交换两位置元素，供 `reorderMode: 'swap'` 使用），未纳入框架入口的公开导出。

这组能力在五个框架的 `primitive/sortable` 入口都会重新导出。

## 常见问题

### 拖拽后顺序没变化

检查 `endPointerDrag` 是否被调用，以及调用方是否消费了 `onChange` / `onDrop` 的结果；`items` 始终是数据源，core 不会替你保存新顺序。

### hover 命中不稳定

命中判定读的是拖拽开始时冻结的布局，不会因为换位动画而漂移。若表现为「拖过目标却没有换位」，先检查元素注册与 containerId 是否正确，而不是去调阈值——阈值由目标的中心决定，没有可调项。

### 换位触发过早或来回跳

换位发生在被拖项的前缘越过目标中线时。如果觉得过早或看到来回跳变，通常是调用方在预览之外又做了一次顺序推导：预览顺序应直接用 `previewItems`，不要再叠加自己的位移计算。

### 原 item 没有占位或列表塌陷

检查 adapter 是否绑定了 `getItemStyle(id)`。active item 需要固定宽高并半透明显示，避免列表布局塌陷；若渲染了 `SortableOverlay`，跟随指针的副本由浮层负责。

### 换位动画太快

`measureLast` 的默认时长为 250ms / `ease`（与 dnd-kit 一致），通过 `animation: { duration, easing }` 覆盖；传 `duration: 0` 接近即时换位。

### `activation: ['handle']` 拖不动

确认 handle 上有 `data-sortable-handle`，或已通过 `getHandleProps(id)` 注册；外置 handle 必须注册。

### 动画不生效

检查 adapter 是否订阅了 snapshot，并在 `motionVersion` 更新后重新读取 `getItemStyle` / `getMotionStyle`。

## 后续扩展

- 网格排序：新增 grid 命中策略，不复用当前线性相邻交换策略硬撑。
- 键盘排序：新增明确 action，例如 `moveActiveBefore`、`moveActiveAfter`，不伪造 pointer 事件。
- 嵌套容器：在命中层引入容器优先级，而不是让 adapter 各自过滤。
