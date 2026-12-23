# Button (Primitive)

Button appearance and button group. Use the `<primitive-button>` tag; the host element itself carries the button semantics. Use the UI layer `<ui-button>` when you need loading, built-in icon placement, and other shortcuts.

## Import

```ts
import { Button, ButtonGroup, ButtonIcon } from '@fex-design/lit/primitive/button'
```

The import registers the three custom elements `<primitive-button>`, `<primitive-button-group>`, and `<primitive-button-icon>`.

## Render modes

Pick one mode per app (`@fex-design/lit/light` or `defineShadowComponents({ styles })` from `@fex-design/lit/shadow`). In light mode the host is the semantic button; in shadow mode the internal `<button>` is exposed as `::part(button)` and styled through `button-class` / `classes.button`, with theme CSS variables inherited into the shadow root.

## Usage

```html
<primitive-button>Default</primitive-button>
<primitive-button variant="solid" color="primary">Primary</primitive-button>

<primitive-button-group>
  <primitive-button>Left</primitive-button>
  <primitive-button>Right</primitive-button>
</primitive-button-group>
```

Icons are written as light DOM children wrapped in `<primitive-button-icon>`:

```html
<primitive-button>
  <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
  Create
</primitive-button>
```

## Attributes

| Attribute | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'solid' \| 'outlined' \| 'dashed' \| 'filled' \| 'text' \| 'link'` | `'outlined'` | No | Button visual variant |
| `color` | `'primary' \| 'danger' \| 'warning' \| 'success' \| 'info'` | - | No | Button semantic color |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | No | Button type; submit / reset associate with the enclosing form via ElementInternals |
| `data-slot` | `string` | `'button'` | No | Overrides data-slot; use it to replace the default value when reusing the part |
| `disabled` | `boolean` | `false` | No | Disables the button; a disabled button enters the native `:disabled` state |

Native attributes (`aria-*`, `dir`, `style`, `class`, etc.) and native events are used directly as element attributes and event listeners and are not redeclared here.

## Behavior

- The component is a form-associated custom element: activation with `type="submit"` calls `requestSubmit` on the enclosing form, and `type="reset"` calls `reset`.
- Keyboard `Enter` / `Space` activate the button, matching the native button.
- The user-provided `class` is merged with the component class (tailwind-merge dedupe); classes added via JS after connection are not merged.

## Using `<icon-plus>` / `<icon-loading>`

The built-in icons used in the examples come from the same package:

```ts
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { LoadingIcon } from '@fex-design/lit/icons/loading'
```

The imports register `<icon-plus>` / `<icon-loading>`; inside a button the SVG automatically matches `--button-icon-size`.
