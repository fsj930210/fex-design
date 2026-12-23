# React Primitive Listbox

Styled, composable Listbox parts for keyboard-selectable option lists. Selection state lives in `@fex-design/core/selection`; ListboxItem declares its own `value` and `disabled`, so ListboxRoot never maps item data.

## Import

    import { ListboxRoot, ListboxItem, ListboxItemIndicator } from '@fex-design/react/primitive/listbox'

## API

- ListboxRoot: value, defaultValue, multiple, disabled, orientation, variant, and value change callback.
- ListboxItem: value, disabled, and select callback. Item content is composed by the caller.
- ListboxItemIndicator: optional selection mark, defaults to a check icon and only shows while selected.
- ListboxGroup and ListboxGroupLabel: group items under a heading.
- ListboxList: data-driven list part. Pass normalized groups from `normalizeListboxOptions`; set `virtual={{ itemHeight, overscan }}` to render only visible rows for large lists. `renderItem(option, { posinset, setsize })` supplies each row's content.

## Selection modes

- Listbox defaults to a display-only list: items render role="listitem" and selection, keyboard navigation, and indicators are disabled. Pass `selectable` to enable selection, or `checkable` to enable checking — the two are independent and neither implies the other; the list becomes interactive when either is set.
- `checkable` on ListboxRoot renders a checkbox before the item label (checking implies multiple selection; no need to pass `selectable`). Checked rows keep the plain background — the checkbox carries the state. The data-driven ListboxList renders a built-in select-all row with an indeterminate state, and Ctrl+A on the focused list toggles select-all.
- Compose `ListboxItemIndicator` inside items: with `checkable` it renders a checkbox bound to the item's selected state; without it renders the check mark.

## Virtual scrolling

    import { ListboxRoot, ListboxList } from '@fex-design/react/primitive/listbox'
    import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

    const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })
    <ListboxRoot>
      <ListboxList groups={groups} virtual={{ itemHeight: 32, overscan: 4 }}
        renderItem={(option) => <ListboxItemLabel>{option.label}</ListboxItemLabel>} />
    </ListboxRoot>

`itemHeight` is the fixed row height used to size the scroll range; `overscan` is the number of rows rendered outside the viewport (default 4). The scrolling container is capped in height when `virtual` is set.

## Accessibility

ListboxRoot renders role="listbox" with aria-multiselectable and aria-orientation. ListboxItem renders role="option" with aria-selected and aria-disabled. In the declarative composition each item is focusable with Tab and selects with Enter or Space. When a data-driven ListboxList is used, the root becomes the single tab stop (tabIndex=0) and uses aria-activedescendant to point at the active option; Arrow keys move the active value (Left/Right when horizontal), Home/End jump to the ends, and Enter/Space selects. The active option is scrolled into view automatically in virtual mode. Give ListboxRoot an accessible name when no visible heading is present.
