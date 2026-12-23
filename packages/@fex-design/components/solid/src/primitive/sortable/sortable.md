# Solid Primitive Sortable

用指针拖动改变列表、看板或容器内条目顺序的原子部件。排序状态由 `@fex-design/core/sortable` 持有，调用方通过 `items` 与 `onChange` 持有数据源。

## Import

Import `SortableRoot`, `SortableItem`, `SortableHandle`, `SortableOverlay`, `SortableRegion`, `useSortable`, `arrayMove`, `moveSortableItems` and `sortableIndex` from `@fex-design/solid/primitive/sortable`.

## Parts

- `SortableRoot` renders a `div`, provides context and owns state.
- `SortableItem` renders a `div`, registers the element and binds pointerdown.
- `SortableHandle` renders a primitive `Button` (default `variant="text"`) and marks itself with `data-sortable-handle`. Where you place it inside the content — leading, middle, trailing or nested — is entirely up to you; the component never assumes a position.
- `SortableOverlay` renders in place inside the root by default so it shares the same inheritance chain as `SortableItem` (CSS variables and theme apply to it too); pass `container` to mount it elsewhere. Geometry still comes from core.
- `SortableRegion` renders an extra container under the same root for cross-container drags.

All parts forward native attributes and merge `class` / `style`; core geometry is applied last and wins.

## API

`SortableRoot` accepts `items` (required), `axis`, `activation`, `disabled`, `animation`, `canDrop`, `containerId` and `class`. Callbacks are `onChange`, `onDragStart`, `onDragMove`, `onDragOver`, `onDrop`, `onDragEnd` and `onDragCancel`. `children` is either JSX or a render prop `(state: { items }) => JSX.Element` giving the live preview order.

`SortableItem` accepts `id` (required), `containerId`, `class` and `style`; its children may be a render prop `({ props, state }) => JSX` where `state` is `{ active, dragging }`. `SortableHandle` extends `ButtonProps` (`variant`, `color`, `type`, `disabled`, `aria-label`, `children`). `SortableOverlay` accepts `container`, `class`, `style` and a render-prop child with `{ activeId, style }`. `SortableRegion` accepts `containerId` and `class`.

`activation` is an allowed set: `['item']` (default), `['handle']` or `['handle', 'item']`. `axis="x"` uses LTR geometry, so RTL containers should use the vertical axis.

## Events and helpers

`onChange` fires only when the order actually changed. Drag events carry `active`, `over`, `items`, `previewItems`, `delta` and `nativeEvent`; `index` is the position in the data source. `onDragCancel` is exclusive — it does not also fire `onDragEnd`.

`arrayMove(array, from, to)`, `moveSortableItems(items, active, over)` and `sortableIndex(items, id)` are exported for use in `onDrop` handlers.

## Nested containers

`SortableRegion`s can nest: put a node's row in its parent container and its own child container right below that row, and you get a sortable tree — one container per level, each node moving together with its subtree. See the "Tree sorting" example.

## Custom DOM

`useSortable(options)` returns the same controller bindings (`previewItems`, `getContainerProps`, `getItemProps`, `getHandleProps`, `getItemStyle`, `getMotionStyle`, `getOverlayStyle`, `registerMotionTarget`, `cancelDrag`) for hand-written markup. The controller needs real elements via `getBoundingClientRect` and cannot run headless.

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

## Styling

Pass `class` / `style` to the part you want to change; spacing, height and padding are layout concerns. Set `--sortable-item-background`, `--sortable-item-hover-background`, `--sortable-item-border-color`, `--sortable-item-color` and `--sortable-item-radius` on `SortableRoot` for a consistent theme across Item and Overlay.

## Accessibility

`SortableHandle` is a button — always give it an `aria-label`. The core tracks pointer events only; provide your own keyboard alternative if drag reordering must be keyboard accessible.
