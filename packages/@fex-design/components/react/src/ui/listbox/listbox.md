# React UI Listbox

UI Listbox is the options-driven shortcut. It maps `options` onto the Listbox primitive parts (root, group, group label, item, item label, item indicator) and keeps selection state in `@fex-design/core/selection`. It creates no DOM structure of its own.

## Import

    import { Listbox } from '@fex-design/react/ui/listbox'

## API

- Listbox: options (required), fieldNames, value, defaultValue, multiple, disabled, orientation, variant, onChange, labelRender, indicator, classNames, styles.
- `options` accepts a flat list or nested groups; a group is an item with an `options` array whose `label` becomes the group heading.
- `labelRender(item, state)` replaces the content of `ListboxItemLabel` and may return any node, including a two-line description.
- `indicator` applies to the whole list: it defaults to the built-in check icon, `false` removes the part, `{ render }` supplies custom content while keeping the selected-state behavior. There is no per-item override — use one Listbox per customization when a list mixes marks.
- `classNames` / `styles` target `root`, `group`, `groupLabel`, `item`, `itemLabel`, and `itemIndicator` — each key maps to a real primitive part.
- `virtual?: { itemHeight, overscan }`: enables virtual scrolling. Only visible rows are mounted for large `options`; `itemHeight` is the fixed row height, `overscan` (default 4) is the number of rows rendered outside the viewport.

## Selection modes

- `selectable`: pass `selectable` for a selectable list; explicit false forces a display-only list (role switches from listbox to list, selection/keyboard interactions disabled). Unset follows `checkable` — display-only by default.
- `checkable` (default false): checkbox-based multi-select with the checkbox before the label (checked rows keep the plain background) and a built-in select-all row (indeterminate state included); Ctrl+A toggles select-all when the list is focused.
- `showSelectAll` (default true): hides the built-in select-all row when false.

## Virtual scrolling

    import { Listbox } from '@fex-design/react/ui/listbox'
    <Listbox options={options} virtual={{ itemHeight: 32, overscan: 4 }} />

## Accessibility

The listbox root renders role="listbox" with aria-multiselectable and aria-orientation. Each item renders role="option" with aria-selected and aria-disabled. The root is the single tab stop (tabIndex=0) and uses aria-activedescendant to point at the active option: Arrow keys move the active value (Left/Right when horizontal), Home/End jump to the ends, and Enter/Space selects. In virtual mode the active option is scrolled into view automatically and carries aria-posinset/aria-setsize. Give the listbox an accessible name when no visible heading is present.
