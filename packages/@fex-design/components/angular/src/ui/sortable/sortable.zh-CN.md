# SortableRoot

## 导入

```ts
import { SortableRoot, SortableHandle } from '@fex-design/angular/ui/sortable'
```

## 选择器

`div[sortable]`

## 输入

| 名称       | 类型                     | 默认值     | 必填 | 说明                                                 |
| ---------- | ------------------------ | ---------- | ---- | ---------------------------------------------------- |
| items      | `SortableItems`          | -          | 是   | id 顺序；对象形式切换为多容器。                      |
| overlay    | `boolean`                | `true`     | 否   | 拖拽时渲染浮层副本；缺省沿用 item 样式。             |
| regions    | `SortableRegionConfig[]` | 对象键     | 否   | 多容器区域的顺序与标题。                             |
| classNames | `SortableClassNames`     | `{}`       | 否   | 各命名部件的类名；`handle` 作用于 `SortableHandle`。 |
| styles     | `SortableStyles`         | `{}`       | 否   | 各命名部件的行内样式（CSS 文本）。                   |
| class      | `string`                 | -          | 否   | 根类名，在 `classNames.root` 之后合并。              |
| axis       | `'x' \| 'y'`             | `'y'`      | 否   | 判断换位的主轴。                                     |
| activation | `('item' \| 'handle')[]` | `['item']` | 否   | 允许起拖的区域集合。                                 |
| disabled   | `boolean \| string[]`    | -          | 否   | 禁用全部，或禁用指定 id。                            |
| animation  | `SortableMotionOptions`  | -          | 否   | FLIP 换位动画配置。                                  |
| canDrop    | `(context) => boolean`   | -          | 否   | 松手前的最终校验。                                   |

## 输出

| 名称        | 载荷                      | 说明                                       |
| ----------- | ------------------------- | ------------------------------------------ |
| itemsChange | `SortableItems`           | 提交后的顺序，仅顺序变化时触发。           |
| dragStart   | `SortableDragStartEvent`  | 越过起拖阈值后触发一次。                   |
| dragMove    | `SortableDragMoveEvent`   | 手势中每次 pointermove 触发。              |
| dragOver    | `SortableDragOverEvent`   | over 目标变化时触发。                      |
| drop        | `SortableDropEvent`       | 松手且通过 canDrop 校验时触发。            |
| dragEnd     | `SortableDragEndEvent`    | 每次手势收尾触发，`dropped` 表示是否提交。 |
| dragCancel  | `SortableDragCancelEvent` | Esc、pointercancel 或程序取消时触发。      |

## 内容投影

| 模板    | 上下文                     | 说明                                       |
| ------- | -------------------------- | ------------------------------------------ |
| `#item` | `{ $implicit, id, index }` | 行内容，行与浮层共用；省略时渲染 id 文本。 |

```html
<div sortable [items]="items()" [classNames]="rowClassNames" (itemsChange)="onChange($event)">
  <ng-template #item let-id let-index="index">
    <button sortableHandle aria-label="拖动排序"></button>
    <span>{{ id }}</span>
  </ng-template>
</div>
```

## 语义部件

| 部件        | 元素                                                                         |
| ----------- | ---------------------------------------------------------------------------- |
| root        | 宿主元素                                                                     |
| item        | 行元素（`div[sortableItem]`）                                                |
| handle      | `SortableHandle` 按钮（`button[sortableHandle]`），带 `data-sortable-handle` |
| overlay     | 浮层容器（`div[sortableOverlay]`）                                           |
| region      | 区域容器（`div[sortableRegion]`）                                            |
| regionLabel | 区域标题元素                                                                 |

## SortableHandle

```ts
import { SortableHandle } from '@fex-design/angular/ui/sortable'
```

选择器 `button[sortableHandle]`。放进 `#item` 模板的任意位置，位置完全由你决定。配合 `[activation]="['handle']"` 时只有它起拖，行内其他位置保持可点击。

| 名称  | 类型     | 默认值 | 必填 | 说明                              |
| ----- | -------- | ------ | ---- | --------------------------------- |
| class | `string` | -      | 否   | 在 `classNames.handle` 之后合并。 |

投影内容会替换内置抓取图标；`aria-*` 属性直接透传。宿主上的 `style` 属性在 `styles.handle` 之后合并。

## 类型

```ts
interface SortableRegionConfig {
  containerId: string
  label?: string
}

interface SortableItemTemplateContext {
  $implicit: SortableId
  id: SortableId
  index: number
}

type SortableClassNames = Partial<
  Record<'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel', string>
>

type SortableStyles = Partial<
  Record<'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel', string>
>
```

## 导出

| 名称              | 类型 | 说明                          |
| ----------------- | ---- | ----------------------------- |
| SortableRoot          | 组件 | 列表入口。                    |
| SortableHandle    | 组件 | 放在行模板里的拖拽把手。      |
| arrayMove         | 函数 | 扁平数组内的换位。            |
| moveSortableItems | 函数 | 跨容器移动 id。               |
| sortableIndex     | 函数 | 查询 id 在 `items` 中的下标。 |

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
```

## 浮层与 item 的关系

浮层是 item 的视觉副本，所以默认**直接复用 item 的类名与样式**：不传 `classNames.overlay` / `styles.overlay` 时，浮层拿到的是同一份 item 样式，盒模型（内距、字号、行内对齐）与表面样式由组件样式统一定义，不用你手抄一遍。传了就以你给的为准，需要叠加时写 `cn(item 类名, 额外样式)`。

浮层默认就地渲染在 `SortableRoot` 内，Root 上的 CSS 变量、主题类和字体对它同样生效；需要脱离当前层叠上下文时，改用 Primitive 的 `container`（Vue 是 `to`）挂到别处。

「浮起来」只靠阴影，不靠加粗线条：`ring-*` / `outline` 画在 border 外侧，1px ring 叠 1px border 会让轮廓看起来变成 2px，浮层就比 item 粗一圈。覆盖浮层样式时只调阴影、底色、文字色这类不改变几何的属性。

## CSS 变量

| 变量                             | 说明                       |
| -------------------------------- | -------------------------- |
| --sortable-item-radius           | Item 与 Overlay 的圆角。   |
| --sortable-item-border-color     | Item 与 Overlay 的边框色。 |
| --sortable-item-background       | Item 与 Overlay 的背景色。 |
| --sortable-item-hover-background | Item 悬停背景色。          |
| --sortable-item-color            | Item 与 Overlay 的文字色。 |
