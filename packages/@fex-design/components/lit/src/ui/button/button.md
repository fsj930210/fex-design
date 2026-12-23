# Button

UI Button is the shortcut wrapper over Primitive Button. Use the `<ui-button>` tag: on top of the Primitive variant / color it adds size, effect, loading, and the built-in icon placement protocol.

## Import

```ts
import { Button, ButtonGroup } from '@fex-design/lit/ui/button'
```

The import registers `<ui-button>` (and, through its dependencies, the internal parts `<primitive-button>`, `<primitive-button-group>`, etc.).

## Render modes

One application picks exactly one mode; each docs example is shown in both modes in separate iframes.

```ts
// Light DOM (default): the host is the button itself; class / style apply directly.
import '@fex-design/lit/light'

// Shadow DOM: pass Tailwind-compiled CSS before importing components.
import { defineShadowComponents } from '@fex-design/lit/shadow'
defineShadowComponents({ styles: compiledFexCss })
```

In shadow mode the internal button is exposed as `::part(button)`, icon regions as `::part(start-icon)` / `::part(end-icon)`. Use `button-class` / `start-icon-class` / `end-icon-class` or the `classes` object for structural overrides; theme CSS variables inherit through the shadow root.

## Usage

```html
<ui-button>Default</ui-button>
<ui-button variant="solid" color="primary" size="lg">Primary</ui-button>
<ui-button loading>Saving</ui-button>
```

Icons are declared with the slot attribute:

```html
<ui-button>
  <icon-plus slot="start"></icon-plus>
  Create
</ui-button>
<ui-button icon-placement="end">
  <icon-plus slot="end"></icon-plus>
  Continue
</ui-button>
```

Custom loading indicator:

```html
<ui-button loading>
  <span slot="loading-indicator" class="animate-pulse">•••</span>
  Uploading
</ui-button>
```

## Attributes

| Attribute | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'solid' \| 'outlined' \| 'dashed' \| 'filled' \| 'text' \| 'link'` | `'outlined'` | No | Button visual variant |
| `color` | `'primary' \| 'danger' \| 'warning' \| 'success' \| 'info'` | - | No | Button semantic color |
| `size` | `'sm' \| 'md' \| 'lg' \| 'icon-sm' \| 'icon-md' \| 'icon-lg'` | `'md'` | No | Button size |
| `effect` | `'expand-icon' \| 'ring-hover' \| 'shine-hover' \| 'gooey-start' \| 'gooey-end' \| 'underline' \| 'hover-underline' \| 'press'` | - | No | Optional visual effect |
| `icon-placement` | `'start' \| 'end'` | `'start'` | No | Placement of the icon or loading icon |
| `loading` | `boolean` | `false` | No | Shows the loading state; the button is not interactive while loading |
| `disabled` | `boolean` | `false` | No | Disables the button |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | No | Button type |
| `data-slot` | `string` | `'button'` | No | Overrides data-slot |
| `start-icon-class` | `string` | - | No | Extra class for the start icon region (ButtonIcon wrapper) |
| `end-icon-class` | `string` | - | No | Extra class for the end icon region |
| `loading-icon-class` | `string` | - | No | Extra class for the default loading indicator |

## Content projection (slots)

| Slot | Description |
| --- | --- |
| Default content | Button text or main content |
| `[slot=start]` | Projected before the text while not loading |
| `[slot=end]` | Projected after the text while not loading |
| `[slot=loading-indicator]` | Replaces the default loading indicator |

Native attributes (`aria-*`, `dir`, `style`, `class`, etc.) and native events are used directly as element attributes and event listeners and are not redeclared here.
