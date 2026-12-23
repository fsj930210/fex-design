# Angular Primitive SortableRoot

用指针拖动改变列表、看板或容器内条目顺序的原子部件。排序状态由 `@fex-design/core/sortable` 持有，调用方通过 `items` 输入与 `itemsChange` 输出持有数据源。

## Import

Import `SortableRoot`, `SortableItem`, `SortableHandle`, `SortableOverlay`, `SortableRegion`, `useSortable`, `SORTABLE_CONTEXT`, `arrayMove`, `moveSortableItems` and `sortableIndex` from `@fex-design/angular/primitive/sortable`.

## Directives

Parts are attribute directives, not wrapper components:

- `div[sortable]` (`SortableRoot`, `exportAs: 'sortable'`) provides context and owns state.
- `[sortableItem]` (`SortableItem`) registers the element and binds pointerdown; the attribute value is the item id.
- `button[sortableHandle]` (`SortableHandle`) marks a native `button` with `data-sortable-handle` and the shared handle class. Where you place it inside the content — leading, middle, trailing or nested — is entirely up to you; the directive never assumes a position.
- `[sortableOverlay]` (`SortableOverlay`) renders in place inside the root by default so it shares the same inheritance chain as `SortableItem` (CSS variables and theme apply to it too); pass `container` to move the host elsewhere. Geometry still comes from core.
- `[sortableRegion]` (`SortableRegion`) adds an extra container under the same root for cross-container drags; the attribute value is the container id.

Host `class` / `style` are merged through `createHostClassName`; core geometry is applied last and wins.

## API

`SortableRoot` inputs: `items` (required), `containerId`, `axis`, `activation`, `disabled`, `animation`, `canDrop`, `class`. Outputs: `itemsChange`, `dragStart`, `dragMove`, `dragOver`, `drop`, `dragEnd`, `dragCancel`.

Angular has no render prop or scoped slot: read the live preview order from the root reference via `previewItemsOf(containerId?)`, for example `@for (id of root.previewItemsOf(); track id)`. The root also exposes `snapshot()`, `stateOf(id)` and `getOverlayStyle()` for template use.

`SortableItem` takes `sortableItem` (item id), `containerId` and `class`; `SortableRegion` takes `sortableRegion` (container id) and `class`. `SortableHandle` accepts `class` on a native `button` — give it a `type` and an `aria-label` yourself. `SortableOverlay` accepts `class` and `container` (mount node, rendered in place by default) and projects its content; `activeId` exposes the dragged item for direct template use.

`activation` is an allowed set: `['item']` (default), `['handle']` or `['handle', 'item']`. `axis="x"` uses LTR geometry, so RTL containers should use the vertical axis.

## Events and helpers

`itemsChange` fires only when the order actually changed. Drag events carry `active`, `over`, `items`, `previewItems`, `delta` and `nativeEvent`; `index` is the position in the data source. `dragCancel` is exclusive — it does not also fire `dragEnd`.

`arrayMove(array, from, to)`, `moveSortableItems(items, active, over)` and `sortableIndex(items, id)` are exported for use in `drop` handlers.

## Nested containers

`SortableRegion`s can nest: put a node's row in its parent container and its own child container right below that row, and you get a sortable tree — one container per level, each node moving together with its subtree. See the "Tree sorting" example.

## Custom DOM

`useSortable(getOptions, containerId)` returns the same controller bindings (`containerId`, `snapshot`, `previewItems`, `syncOptions`, `startDrag`, `registerContainer`, `registerItem`, `registerHandle`, `getItemStyle`, `getItemState`, `getOverlayStyle`, `registerMotionTarget`, `cancelDrag`, `destroy`) for hand-written directives. The controller needs real elements via `getBoundingClientRect` and cannot run headless.

## id and item keys

`items` holds ids, not your business objects: SortableRoot only owns the order and never reads, caches or transforms item content.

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

Pass `class` / `style` to the directive host you want to change; spacing, height and padding are layout concerns. Set `--sortable-item-background`, `--sortable-item-hover-background`, `--sortable-item-border-color`, `--sortable-item-color` and `--sortable-item-radius` on the root for a consistent theme across Item and Overlay.

## Accessibility

`SortableHandle` sits on a native `button` — always give it a `type` and an `aria-label`. The core tracks pointer events only; provide your own keyboard alternative if drag reordering must be keyboard accessible.
