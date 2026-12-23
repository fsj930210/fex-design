# Table UI

## Purpose

A table rendering shortcut over the Table Primitive. Callers build a TanStack instance with `useTable` and pass it as `table`; Table handles the shell composition (toolbar, pagination bar, footer, empty/loading states, appearance), while all interaction state stays in TanStack.

## Import and usage

Named imports: `Table`, `useTable`, `defaultFeatureSet`, `TableColumnsPanel` and types from `@fex-design/react/ui/table`. `useTable` is the wrapped entry with all features prebound and `manual*` defaulting to `true`; raw TanStack symbols (`tableFeatures`, `ColumnDef`, ...) remain imported from `@tanstack/react-table` when needed.

```tsx
import { tableFeatures, useTable, type ColumnDef } from '@tanstack/react-table'
import { Table } from '@fex-design/react/ui/table'

const features = tableFeatures({})

export default function Example() {
  const columns: ColumnDef<typeof features, Person>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'department', header: 'Department' },
  ]
  const table = useTable({ features, data: people, columns, getRowId: (row) => row.id })
  return <Table table={table} />
}
```

For selection, expand or row-number columns, pass the config through the `rowSelection` / `expanded` groups of `useTable` and the column is inserted automatically: the column-config keys (`type`, `size`, `align`, `header`, `hideSelectAll`, `getCheckboxProps`, `getHeaderCheckboxProps`, `cell`, `expandRowByClick`) are handed to the column factory, while position / pinning / width come from the group's `column` (`SpecialColumnConfig`). The `createSelectionColumn` / `createExpandColumn` / `createRowNumberColumn` factories remain available when you need exact control over column order:

```tsx
import { createRowNumberColumn, Table } from '@fex-design/react/ui/table'

const columns = [
  createRowNumberColumn({ scope: 'all' }),
  { accessorKey: 'name', header: 'Name' },
]
const table = useTable({
  features,
  data: people,
  columns,
  getRowId: (row) => row.id,
  rowSelection: { type: 'checkbox', align: 'center' },
})
return <Table table={table} />
```

## Props

| Name                                        | Type                                                       | Default                    | Required | Description                                                                                                                                                                                   |
| ------------------------------------------- | ---------------------------------------------------------- | -------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| table                                       | `ReactTable<TFeatures, TData>`                             | -                          | Yes      | Instance built with TanStack `useTable`, carrying data/columns/state; can be shared with `TableColumnsPanel`.                                                                                 |
| pagination                                  | `boolean \| TablePaginationOptions`                        | `false`                    | No       | Render a pagination bar from the UI Pagination. The client total is derived automatically; provide `total` in server mode. `showTotal` takes `(total) => ReactNode` to customize the summary. |
| toolbar                                     | `ReactNode`                                                | -                          | No       | Content rendered above the table in the toolbar slot.                                                                                                                                         |
| caption                                     | `ReactNode`                                                | -                          | No       | Table caption content.                                                                                                                                                                        |
| footer                                      | `ReactNode \| TableFooterConfig`                           | -                          | No       | Table footer content; config form renders cells, colSpan and alignment.                                                                                                                       |
| footerSticky                                | `boolean`                                                  | `false`                    | No       | Stick the footer to the bottom of the scroll area.                                                                                                                                            |
| empty                                       | `ReactNode \| false`                                       | `No data`                  | No       | Empty-state content; `false` hides it.                                                                                                                                                        |
| loading                                     | `boolean \| TableLoadingProps`                             | `false`                    | No       | Loading overlay over the body; the header stays mounted.                                                                                                                                      |
| virtual                                     | `boolean \| TableVirtualOptions`                           | `false`                    | No       | Virtualize the body rows.                                                                                                                                                                     |
| scroll                                      | `TableScrollOptions`                                       | -                          | No       | Scroll viewport size (`x` / `y`).                                                                                                                                                             |
| border / striped / hoverable                | `boolean`                                                  | `false` / `false` / `true` | No       | Appearance switches.                                                                                                                                                                          |
| density                                     | `sm \| md \| lg`                                           | `md`                       | No       | Row height and cell padding preset.                                                                                                                                                           |
| sticky                                      | `boolean \| TableStickyOptions`                            | `false`                    | No       | Page-level sticky header.                                                                                                                                                                     |
| ref                                         | `Ref<TableHandle>`                                         | -                          | No       | Imperative handle: `scrollTo` / `clearSelection` / `clearSort` / `clearFilter`.                                                                                                                |
| onScroll                                    | `(position) => void`                                       | -                          | No       | Fires with `{ top, left, max }` on scroll.                                                                                                                                                    |
| onRow / onHeaderRow                         | `(target, index) => attributes \| undefined`               | -                          | No       | Per-row / header-row native attributes and events (onClick, onDoubleClick, onContextMenu, onMouseEnter/Leave, ...).                                                                            |
| onCell / onHeaderCell                       | `(target) => attributes \| undefined`                      | -                          | No       | Per-cell / header native attributes; `onCell` also accepts colSpan/rowSpan/hidden for merged cells.                                                                                            |
| classNames                                  | `TableClassNames`                                          | -                          | No       | Class names by semantic part.                                                                                                                                                                 |
| styles                                      | `TableStyles`                                              | -                          | No       | Inline styles by semantic part.                                                                                                                                                               |

`data`, `columns`, `features` and all TanStack options (`state`, `initialState`, `onXxxChange`, `manualXxx`, `enableXxx`, `getSubRows`, `getRowId`, `columnResizeMode`, ...) are passed to `useTable`, not through Table.

## Events and controlled state

Every interaction state is owned by TanStack. Pass `state` plus the matching `onXxxChange` to `useTable` for controlled usage, or `initialState` for uncontrolled usage. The pagination bar reads `table.state.pagination` and writes through `table.setPagination`; a user `onChange` in the table `pagination` config is called as well.

## Content and native attributes

Renderers in `ColumnDef.header` / `ColumnDef.cell` own their content. The header controls (`TableColumnSortButton`, `TableColumnFilterPanel`, `TableColumnResizeHandle`, `TableColumnContextMenu`) are exported for you to compose inside those renderers; the table never injects controls automatically. Column pinning is configured through `columnPinning` or the column menu `pin` action, not a header button. Native `div` attributes on the root (`id`, `title`, `aria-*`, event handlers) are forwarded to the outer container.

`TableColumnsPanel` is exported as an independent component. Place it anywhere and pass the same `table` instance to it and to `Table`. It supports a custom `trigger` content, `showCheckbox` for visibility, and `enableReorder` / `showHandle` / `canDrop` for ordering.

## Structured styles

`classNames` and `styles` accept the parts `root`, `toolbar`, `container`, `table`, `caption`, `header`, `headerRow`, `head`, `body`, `row`, `cell`, `footer`, `loading`, `empty`, `pagination` and `resizeHandle`. `root` is the only styling entry for the outer wrapper — there is no standalone `className` / `style` prop. Attributes provided through `onRow` / `onCell` / `onHeaderCell` are applied last, so they win over these structured styles.

## CSS variables

Table UI defines no new CSS variables. It inherits the Table Primitive variables such as `--table-radius`, `--table-row-height`, `--table-cell-padding-x`, `--table-cell-padding-y`, `--table-border-color`, `--table-header-background`, `--table-striped-background` and `--table-empty-height`. Override them on the component container; defaults match the built-in appearance.

## Notes

- Selection, expand and row-number columns are configured through the `rowSelection` / `expanded` / `rowNumber` groups of `useTable` (auto-inserted, with full column config such as getCheckboxProps / getHeaderCheckboxProps / cell / expandRowByClick); use the `createXxxColumn` factories when exact column order is needed. The factories are imported from this entry. The row-number header defaults to `序号`.
- Table takes exactly one `table` instance. There is no self-managed mode, and no structural columns or header controls are injected.

## Examples

basic, appearance, selection, row-number, sorting, filtering, pagination, columns-panel, pinning, expansion, sizing, editing, states, virtual, direction, css-variables, semantic-styles.
