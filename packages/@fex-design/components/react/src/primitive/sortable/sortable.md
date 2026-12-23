# Sortable

## Import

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

## Parts

| Part              | Element            | Description                                                                                        |
| ----------------- | ------------------ | -------------------------------------------------------------------------------------------------- |
| `SortableRoot`    | `div`              | Container; provides context, registers the default region, owns state.                             |
| `SortableItem`    | `div`              | Registers the element, binds pointerdown, applies drag geometry.                                   |
| `SortableHandle`  | Primitive `Button` | Drag affordance; only adds `data-sortable-handle`.                                                 |
| `SortableOverlay` | `div` (in place)   | Floating preview; renders in place inside the root to inherit variables. Geometry comes from core. |
| `SortableRegion`  | `div`              | Extra container under the same root.                                                               |

## SortableRoot props

| Name          | Type                                | Default              | Required | Description                                            |
| ------------- | ----------------------------------- | -------------------- | -------- | ------------------------------------------------------ |
| `items`       | `SortableItems`                     | -                    | Yes      | Single-container array or container record.            |
| `axis`        | `'x' \| 'y'`                        | `undefined`          | No       | Axis used to detect reordering.                        |
| `containerId` | `string`                            | `'default'`          | No       | Container id of the root region.                       |
| `activation`  | `('item' \| 'handle')[]`            | `['item']`           | No       | Allowed drag origins.                                  |
| `disabled`    | `boolean \| SortableId[]`           | `undefined`          | No       | Disable everything, or specific ids.                   |
| `animation`   | `SortableMotionOptions`             | core default (250ms) | No       | FLIP motion options.                                   |
| `canDrop`     | `(context) => boolean`              | -                    | No       | Vetoes a preview or a drop.                            |
| `children`    | `ReactNode \| (state) => ReactNode` | -                    | No       | Render prop receives `{ items }` (live preview order). |

| Event          | Payload                   | Description                                           |
| -------------- | ------------------------- | ----------------------------------------------------- |
| `onChange`     | `items`                   | Committed order, fires only when it changed.          |
| `onDragStart`  | `SortableDragStartEvent`  | Fires once after the activation threshold.            |
| `onDragMove`   | `SortableDragMoveEvent`   | Fires on every pointermove.                           |
| `onDragOver`   | `SortableDragOverEvent`   | Fires when the over target changes.                   |
| `onDrop`       | `SortableDropEvent`       | Fires once on an accepted drop.                       |
| `onDragEnd`    | `SortableDragEndEvent`    | Fires once per gesture; `dropped` reports the result. |
| `onDragCancel` | `SortableDragCancelEvent` | Fires on Escape, pointercancel or `cancelDrag()`.     |

## SortableItem props

| Name          | Type                                | Default     | Required | Description                                                                        |
| ------------- | ----------------------------------- | ----------- | -------- | ---------------------------------------------------------------------------------- |
| `id`          | `SortableId`                        | -           | Yes      | Item id, must exist in `items`.                                                    |
| `containerId` | `string`                            | `'default'` | No       | Container the item lives in.                                                       |
| `children`    | `ReactNode \| (state) => ReactNode` | -           | No       | Content or render prop with `{ props, state }`; `state` is `{ active, dragging }`. |

## SortableHandle props

Extends `ButtonProps` (`variant`, `color`, `disabled`, `className`, `style`, `aria-label`, `children`). Defaults to `variant="text"` and `type="button"`, and always renders `data-sortable-handle`. Where you place it inside the content — leading, middle, trailing or nested — is entirely up to you; the component never assumes a position.

## SortableOverlay props

| Name        | Type                                  | Default | Required | Description                                                                                |
| ----------- | ------------------------------------- | ------- | -------- | ------------------------------------------------------------------------------------------ |
| `container` | `Element \| DocumentFragment \| null` | -       | No       | Mount target; omit to render in place inside the root and inherit CSS variables and theme. |
| `children`  | `ReactNode \| (state) => ReactNode`   | -       | Yes      | Overlay content; `state` is `{ activeId, style }`.                                         |

## SortableRegion props

| Name          | Type        | Default | Required | Description                                 |
| ------------- | ----------- | ------- | -------- | ------------------------------------------- |
| `containerId` | `string`    | -       | Yes      | Container key, must match a key in `items`. |
| `children`    | `ReactNode` | -       | No       | Region content.                             |

Regions can nest: put a node's row in its parent container and its child container right below the row, and you get a sortable tree — one container per level, with each node moving together with its subtree. See the "Tree sorting" example.

## Event payloads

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

`index` is the position in `items`. Requests are reported by `previewItems` during the gesture and by `onChange` after the drop.

## Helpers

| Helper                               | Description                                                         |
| ------------------------------------ | ------------------------------------------------------------------- |
| `arrayMove(array, from, to)`         | Pure array move, supports negative indexes.                         |
| `moveSortableItems(items, from, to)` | Array or record in, same shape out; supports cross-container moves. |
| `sortableIndex(items, id)`           | Returns `{ id, containerId, index }` or `null`.                     |

## useSortable

```ts
const sortable = useSortable({ items, axis: 'x', onChange: setOrder })
```

| Member                 | Description                       |
| ---------------------- | --------------------------------- |
| `previewItems`         | Live order during the gesture.    |
| `getContainerProps`    | Props for the container element.  |
| `getItemProps`         | Props for an item element.        |
| `getItemState`         | `{ active, dragging }` for an id. |
| `getHandleProps`       | Props for an external handle.     |
| `getItemStyle`         | Drag geometry style for an item.  |
| `getMotionStyle`       | FLIP motion style for an item.    |
| `getOverlayStyle`      | Style for a custom overlay.       |
| `registerMotionTarget` | Registers an element for FLIP.    |
| `cancelDrag`           | Cancels the current gesture.      |

## id and item keys

`items` holds ids, not your business objects: Sortable only owns the order and never reads, caches or transforms item content.

An id is the **stable unique key** of one item, and it has to satisfy all three:

- Unique within one `items` value: duplicate ids make two items share one slot and one animation.
- Stable across renders: the same record must produce the same string every render.
- Independent of position: never use an index and never use a value generated during render, otherwise the same item looks like a new one after a move.

It does not have to be a field literally named `id`. An order number, a code, a database primary key or a uuid all work. When the data has no unique field, generate one when the record is created and store it (for example `crypto.randomUUID()`); do not generate it while rendering.

```ts
// Use an existing business key as the id; no extra field needed
const items = rows.map((row) => row.sku)
const rowOf = (id: string) => rows.find((row) => row.sku === id)!
```

## CSS variables

| Variable                         | Description                     |
| -------------------------------- | ------------------------------- |
| --sortable-item-radius           | Item and overlay corner radius. |
| --sortable-item-border-color     | Item and overlay border color.  |
| --sortable-item-background       | Item and overlay background.    |
| --sortable-item-hover-background | Item hover background.          |
| --sortable-item-color            | Item and overlay text color.    |
