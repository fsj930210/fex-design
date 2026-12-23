# Button

UI Button 是 Primitive Button 的快捷封装。标签为 `<ui-button>`：在 Primitive 的 variant / color 之上追加 size、effect、loading 与内置图标位置协议。

## 引入

```ts
import { Button, ButtonGroup } from '@fex-design/lit/ui/button'
```

导入即注册 `<ui-button>`（并随依赖注册 `<primitive-button>`、`<primitive-button-group>` 等内部部件）。

## 渲染模式

一个应用只能选择一种模式；文档中每个示例都在独立 iframe 里同时展示两种模式。

```ts
// Light DOM（默认）：宿主自身即按钮，class / style 直接作用于宿主。
import '@fex-design/lit/light'

// Shadow DOM：导入组件前先传入 Tailwind 编译后的 CSS。
import { defineShadowComponents } from '@fex-design/lit/shadow'
defineShadowComponents({ styles: compiledFexCss })
```

Shadow 模式下内部按钮暴露为 `::part(button)`，图标区为 `::part(start-icon)` / `::part(end-icon)`；结构样式可用 `button-class` / `start-icon-class` / `end-icon-class` 或 `classes` 对象覆盖。主题 CSS 变量可穿透 Shadow DOM 继承。

## 用法

```html
<ui-button>Default</ui-button>
<ui-button variant="solid" color="primary" size="lg">Primary</ui-button>
<ui-button loading>Saving</ui-button>
```

图标通过 slot 属性声明位置：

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

自定义加载指示器：

```html
<ui-button loading>
  <span slot="loading-indicator" class="animate-pulse">•••</span>
  Uploading
</ui-button>
```

## 属性

| 属性 | 类型 | 默认值 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `variant` | `'solid' \| 'outlined' \| 'dashed' \| 'filled' \| 'text' \| 'link'` | `'outlined'` | 否 | 按钮视觉类型 |
| `color` | `'primary' \| 'danger' \| 'warning' \| 'success' \| 'info'` | - | 否 | 按钮语义色 |
| `size` | `'sm' \| 'md' \| 'lg' \| 'icon-sm' \| 'icon-md' \| 'icon-lg'` | `'md'` | 否 | 按钮尺寸 |
| `effect` | `'expand-icon' \| 'ring-hover' \| 'shine-hover' \| 'gooey-start' \| 'gooey-end' \| 'underline' \| 'hover-underline' \| 'press'` | - | 否 | 可选视觉效果 |
| `icon-placement` | `'start' \| 'end'` | `'start'` | 否 | 图标或加载图标的位置 |
| `loading` | `boolean` | `false` | 否 | 是否显示加载状态；加载时按钮不可点击 |
| `disabled` | `boolean` | `false` | 否 | 是否禁用按钮 |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | 否 | 按钮类型 |
| `data-slot` | `string` | `'button'` | 否 | 覆盖 data-slot |
| `start-icon-class` | `string` | - | 否 | start 图标区域（ButtonIcon 包装层）的附加 class |
| `end-icon-class` | `string` | - | 否 | end 图标区域的附加 class |
| `loading-icon-class` | `string` | - | 否 | 默认加载指示器的附加 class |

## 内容投影（slot）

| slot | 说明 |
| --- | --- |
| 默认内容 | 按钮文字或主体内容 |
| `[slot=start]` | 未加载时投影到文本前的图标内容 |
| `[slot=end]` | 未加载时投影到文本后的图标内容 |
| `[slot=loading-indicator]` | 替换 loading 状态的默认指示器 |

原生属性（`aria-*`、`dir`、`style`、`class` 等）与原生事件直接作为元素属性和事件监听使用，不在此重声明。
