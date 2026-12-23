# Angular UI Listbox

Angular UI Listbox is the options-driven shortcut. It maps `options` onto the Listbox primitive parts and keeps selection state in `@fex-design/core/selection`. The `div[listbox]` host is the primitive root, so no extra DOM layer is created.

## Import

    import { Listbox } from '@fex-design/angular/ui/listbox'

## Usage

```html
<div listbox [options]="options" defaultValue="kickflip">
  <ng-template #label let-item>
    <span>{{ item.label }}</span>
  </ng-template>
</div>
```

## API

- `div[listbox]`: options (required), fieldNames, value, defaultValue, multiple, disabled, orientation, variant, classNames, styles, indicator, and the change output.
- `options` accepts a flat list or nested groups; a group is an item with an `options` array whose `label` becomes the group heading.
- The `#label` template replaces the content of `ListboxItemLabel` and may render any markup, including a two-line description. Its scope exposes `item` and `state`.
- The `#indicator` template replaces the mark content; its scope exposes `item` and `state`. `indicator` defaults to the built-in check icon, and `false` removes the part entirely. The template applies to the whole list — there is no per-item override, so use one Listbox per customization when a list mixes marks.
- `classNames` / `styles` target `root`, `group`, `groupLabel`, `item`, `itemLabel`, and `itemIndicator` — each key maps to a real primitive part.
- `virtual?: { itemHeight, overscan }`: enables virtual scrolling for large `options`; only visible rows are mounted. `itemHeight` is the fixed row height, `overscan` (default 4) is rows rendered outside the viewport.

## Selection modes

- `selectable`: pass `selectable` for a selectable list; explicit false forces a display-only list (role switches from listbox to list, selection/keyboard interactions disabled). Unset follows `checkable` — display-only by default.
- `checkable` (default false): checkbox-based multi-select with the checkbox before the label (checked rows keep the plain background) and a built-in select-all row (indeterminate state included); Ctrl+A toggles select-all when the list is focused.
- `showSelectAll` (default true): hides the built-in select-all row when false.

## Virtual scrolling

    <Listbox options={options} virtual={{ itemHeight: 32, overscan: 4 }} />

## Events

`change` emits `[valueOrValues, meta]`. Meta includes `selectedValues`, `previousSelectedValues`, and `changedValues`.

## Accessibility

The listbox root renders role="listbox" with aria-multiselectable and aria-orientation. Each item renders role="option" with aria-selected and aria-disabled. The root is the single tab stop (tabIndex=0) and uses aria-activedescendant: Arrow keys move the active value (Left/Right when horizontal), Home/End jump to the ends, Enter/Space selects, and in virtual mode the active option scrolls into view with aria-posinset/aria-setsize. Give the listbox an accessible name when no visible heading is present.
