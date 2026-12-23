# Button（Primitive）

提供按钮外观与按钮组。标签为 `<primitive-button>`，宿主元素自身承担按钮语义；需要 loading、内置图标位置等快捷能力时使用 UI 层 `<ui-button>`。

## 引入

```ts
import { Button, ButtonGroup, ButtonIcon } from '@fex-design/lit/primitive/button'
```

导入即注册 `<primitive-button>`、`<primitive-button-group>`、`<primitive-button-icon>` 三个自定义元素。

## 渲染模式

每个应用只选一种模式（`@fex-design/lit/light` 或从 `@fex-design/lit/shadow` 调用 `defineShadowComponents({ styles })`）。Light 模式下宿主自身即按钮；Shadow 模式下内部 `<button>` 通过 `::part(button)` 暴露，结构样式用 `button-class` / `classes.button` 覆盖，主题 CSS 变量穿透继承。

## 用法

```html
<primitive-button>Default</primitive-button>
<primitive-button variant="solid" color="primary">Primary</primitive-button>

<primitive-button-group>
  <primitive-button>Left</primitive-button>
  <primitive-button>Right</primitive-button>
</primitive-button-group>
```

图标作为 light DOM 子元素书写，用 `<primitive-button-icon>` 包裹：

```html
<primitive-button>
  <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
  Create
</primitive-button>
```

## 属性

| 属性 | 类型 | 默认值 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `variant` | `'solid' \| 'outlined' \| 'dashed' \| 'filled' \| 'text' \| 'link'` | `'outlined'` | 否 | 按钮视觉类型 |
| `color` | `'primary' \| 'danger' \| 'warning' \| 'success' \| 'info'` | - | 否 | 按钮语义色 |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | 否 | 按钮类型；submit / reset 通过 ElementInternals 关联所在表单 |
| `data-slot` | `string` | `'button'` | 否 | 覆盖 data-slot；透传子组件时替换默认值 |
| `disabled` | `boolean` | `false` | 否 | 是否禁用按钮；禁用时进入原生 `:disabled` 状态 |

原生属性（`aria-*`、`dir`、`style`、`class` 等）与原生事件直接作为元素属性和事件监听使用，不在此重声明。

## 行为说明

- 组件为 form-associated 自定义元素：`type="submit"` 在激活时调用所在表单的 `requestSubmit`，`type="reset"` 调用 `reset`。
- 键盘 `Enter` / `Space` 触发点击，与原生按钮一致。
- 用户传入的 `class` 与组件 class 合并（tailwind-merge 去重）；连接后通过 JS 追加的 class 不会被合并。

## 消费 `<icon-plus>` / `<icon-loading>`

示例中使用的内置图标来自同包：

```ts
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { LoadingIcon } from '@fex-design/lit/icons/loading'
```

导入即注册 `<icon-plus>` / `<icon-loading>`；SVG 在按钮内自动匹配 `--button-icon-size`。
