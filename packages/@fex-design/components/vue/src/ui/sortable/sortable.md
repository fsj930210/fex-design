# Sortable

## Import

```ts
import { Sortable, SortableHandle } from '@fex-design/vue/ui/sortable'
```

## Props

| Name       | Type                     | Default     | Required | Description                                                                    |
| ---------- | ------------------------ | ----------- | -------- | ------------------------------------------------------------------------------ |
| items      | `SortableItems`          | -           | Yes      | Order of ids. A record switches to multi-container mode.                       |
| overlay    | `boolean`                | `true`      | No       | Render the floating copy while dragging; it reuses the item styles by default. |
| regions    | `SortableRegionConfig[]` | record keys | No       | Region order and labels for a record `items`.                                  |
| axis       | `'x' \| 'y'`             | `'y'`       | No       | Axis used to detect reordering.                                                |
| activation | `('item' \| 'handle')[]` | `['item']`  | No       | Allowed drag origins.                                                          |
| disabled   | `boolean \| string[]`    | -           | No       | Disable all rows, or specific ids.                                             |
| animation  | `SortableMotionOptions`  | -           | No       | FLIP reorder animation options.                                                |
| canDrop    | `(context) => boolean`   | -           | No       | Final gate before a drop is accepted.                                          |
| classNames | `SortableClassNames`     | -           | No       | Classes for named parts; `handle` styles `SortableHandle`.                     |
| styles     | `SortableStyles`         | -           | No       | Styles for named parts.                                                        |

Fallthrough attributes (`class`, `style`, listeners) are applied to the root; `class` merges after `classNames.root`.

## Slots

| Name    | Slot props      | Description                                                    |
| ------- | --------------- | -------------------------------------------------------------- |
| default | `{ id, index }` | Row content, reused by the overlay; falls back to the id text. |

## Events

| Name        | Payload                   | Description                                            |
| ----------- | ------------------------- | ------------------------------------------------------ |
| change      | `SortableItems`           | Committed order; fires only when it changed.           |
| drag-start  | `SortableDragStartEvent`  | Fires once after the activation threshold.             |
| drag-move   | `SortableDragMoveEvent`   | Fires on every pointermove during a gesture.           |
| drag-over   | `SortableDragOverEvent`   | Fires when the over target changes.                    |
| drop        | `SortableDropEvent`       | Fires once on an accepted drop.                        |
| drag-end    | `SortableDragEndEvent`    | Fires once per gesture; `dropped` reports the result.  |
| drag-cancel | `SortableDragCancelEvent` | Fires on Escape, pointercancel or programmatic cancel. |

## Semantic parts

| Part        | Element                                                     |
| ----------- | ----------------------------------------------------------- |
| root        | Primitive `SortableRoot` element                            |
| item        | Row element (Primitive `SortableItem`)                      |
| handle      | `SortableHandle` button, marked with `data-sortable-handle` |
| overlay     | Overlay container                                           |
| region      | Region container, only rendered for a record `items`        |
| regionLabel | Region label element                                        |

## SortableHandle

```ts
import { SortableHandle } from '@fex-design/vue/ui/sortable'
```

Place it anywhere inside the row slot; the position is entirely yours. With `activation="['handle']"` only this element starts a drag, so the rest of the row stays clickable.

| Name  | Type         | Default | Required | Description                       |
| ----- | ------------ | ------- | -------- | --------------------------------- |
| class | `string`     | -       | No       | Merged after `classNames.handle`. |
| style | `StyleValue` | -       | No       | Merged after `styles.handle`.     |

| Slot    | Slot props | Description                                  |
| ------- | ---------- | -------------------------------------------- |
| default | -          | Handle content; falls back to the grip icon. |

Other Primitive `SortableHandle` props (`variant`, `color`, `type`) and `aria-*` attributes are forwarded.

## Types

```ts
interface SortableRegionConfig {
  containerId: string
  label?: string
}

interface SortableItemSlotProps {
  id: string
  index: number
}

type SortableClassNames = Partial<
  Record<'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel', string>
>

type SortableStyles = Partial<
  Record<'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel', StyleValue>
>
```

## Exports

| Name              | Kind      | Description                            |
| ----------------- | --------- | -------------------------------------- |
| Sortable          | Component | List entry.                            |
| SortableHandle    | Component | Drag handle placed inside row content. |
| arrayMove         | Function  | Moves one id inside a flat array.      |
| moveSortableItems | Function  | Moves ids across containers.           |
| sortableIndex     | Function  | Returns the index of an id in `items`. |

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
```

## Overlay and item

The overlay is a copy of the item, so it **reuses the item class names and styles by default**: when you do not pass `classNames.overlay` / `styles.overlay`, the overlay receives the same item styles, and the box model (padding, font size, inline alignment) plus the surface come from the shared component styles. Pass your own value to take over; to extend rather than replace, write `cn(the item class, extra)`.

The overlay renders in place inside `SortableRoot` by default, so CSS variables, theme classes and fonts set on the root apply to it as well. To escape the current stacking context, mount it elsewhere with Primitive's `container` (Vue: `to`).

"Floating" comes from shadow only, never from a heavier outline: `ring-*` and `outline` are drawn outside the border, so a 1px ring on top of a 1px border reads as a 2px outline and the overlay looks a size too heavy. When overriding overlay styles, only touch properties that do not change geometry — shadow, background, text colour.

## CSS variables

| Variable                         | Description                     |
| -------------------------------- | ------------------------------- |
| --sortable-item-radius           | Item and overlay corner radius. |
| --sortable-item-border-color     | Item and overlay border color.  |
| --sortable-item-background       | Item and overlay background.    |
| --sortable-item-hover-background | Item hover background.          |
| --sortable-item-color            | Item and overlay text color.    |
