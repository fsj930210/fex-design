# ContextMenu Primitive

ContextMenu 通过 `contextmenu` 事件打开菜单，并将菜单定位到触发事件的指针位置。菜单内容组合 Menu Primitive，ContextMenu 只提供右键触发、浮层定位、挂载和根打开状态。

## 导入

| 框架 | ContextMenu 导入路径 | Menu 导入路径 |
| --- | --- | --- |
| React | `@fex-design/react/primitive/context-menu` | `@fex-design/react/primitive/menu` |
| Vue | `@fex-design/vue/primitive/context-menu` | `@fex-design/vue/primitive/menu` |
| Solid | `@fex-design/solid/primitive/context-menu` | `@fex-design/solid/primitive/menu` |
| Svelte | `@fex-design/svelte/primitive/context-menu` | `@fex-design/svelte/primitive/menu` |
| Angular | `@fex-design/angular/primitive/context-menu` | `@fex-design/angular/primitive/menu` |

## Root 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` / `defaultOpen` | `boolean` | — / `false` | 受控根菜单状态 / 非受控初始状态。 |
| `onOpenChange` | `(open, info) => void` | — | 根菜单状态变化时调用。 |
| `popoverProps` | `ContextMenuPopoverProps` | — | 浮层配置。ContextMenu 将触发方式固定为 `context-menu`，并管理指针定位参考点。 |
| `menuProps` | `ContextMenuMenuProps` | — | 菜单配置，用于菜单项激活、禁用项、方向、尺寸和子菜单行为。 |

`popoverProps` 接受 Popover 使用的通用浮层配置，包括 `side`、`align`、`sideOffset`、`alignOffset`、边界处理、挂载容器、挂载时机、关闭行为和样式扩展。触发方式、允许的触发方式和根打开回调由 ContextMenu 管理，不能通过此对象覆盖。

`menuProps` 接受 Menu 的通用配置。ContextMenu 负责连接根菜单，并保持适用于右键菜单的布局。菜单项激活、禁用项、子菜单、键盘导航和焦点管理由 Menu 负责。

传给 `onOpenChange` 的 `info` 包含变更原因、触发 payload、触发元素、可用的指针坐标和原始事件。同步配置不会触发用户变更事件。

## 部件

| 部件 | 说明 |
| --- | --- |
| `ContextMenuTrigger` | 向调用方已有元素绑定触发属性、ref 和状态。 |
| `ContextMenuContent` | 提供浮动菜单容器和菜单区域。 |
| Menu 部件 | 提供菜单项注册、键盘导航、禁用项、子菜单、焦点管理和菜单项事件。 |

ContextMenu 不提供独立的菜单项 API，也不要求调用方创建第二个 Menu 根。请从 Menu Primitive 入口导入 `MenuItem`、`SubMenu`、分隔线和其他菜单部件，并直接放入 `ContextMenuContent`。

## Core controller 设计

ContextMenu 使用专用组合 controller，结构与 Dropdown controller 对齐，但触发入口固定为 `context-menu`。

| controller 能力 | 职责 |
| --- | --- |
| Popover controller | 管理打开状态、浮层生命周期、viewport 边界、outside pointer、Escape、portal/container 和关闭原因。 |
| Menu controller | 管理菜单项注册、激活、禁用项、方向、尺寸、submenu 值和菜单事件。 |
| Menu DOM binding | 连接 `ContextMenuContent`、Menu item 和 submenu DOM，提供键盘导航、焦点移动、Tab 关闭和子菜单 hover 边界。 |
| Virtual reference | 将 `contextmenu` 事件的 `clientX`、`clientY` 转换为浮层定位参考点；键盘触发使用触发元素的左下方参考点。 |
| Context target | 保存 payload、触发元素、指针坐标和原始事件，并在 `onOpenChange` 的 `info` 中提供。 |

ContextMenu controller 不复制 Menu 状态、菜单项解析或键盘算法。ContextMenu 只协调右键触发、virtual reference、根浮层关闭和 Menu controller 的连接。

ContextMenu controller 对外提供与 Dropdown 同类的绑定能力，包括连接触发元素、连接浮层内容、读取浮层和菜单快照、处理键盘打开以及销毁绑定。五个框架的 Primitive 适配只负责把这些能力表达为各自框架的 props、slot、snippet、directive 或原生事件绑定。

ContextMenu 的打开流程固定为：触发 `contextmenu` 事件、阻止浏览器原生菜单、保存 Context target、更新 virtual reference、请求 Popover controller 打开、由 Menu binding 在打开后的焦点回调中聚焦首项。关闭流程由 Popover controller 统一处理 Escape、outside pointer、Tab 和关闭原因；未取消的 Menu item 激活通过组合 controller 请求根浮层关闭。

## 触发和关闭行为

触发器响应原生 `contextmenu` 事件、`Shift+F10` 或 `ContextMenu` 键。组件会阻止浏览器原生右键菜单。鼠标指针坐标用于定位根菜单。键盘打开时使用触发元素左下方的参考位置。

Escape、外部指针操作和未取消的 Menu 菜单项激活会请求关闭根菜单。菜单项激活、禁用项行为、子菜单行为、键盘导航和焦点移动由 Menu 负责。

## 基础使用

```tsx
import {
  ContextMenuContent,
  ContextMenuRoot,
  ContextMenuTrigger,
} from '@fex-design/react/primitive/context-menu'
import { MenuItem } from '@fex-design/react/primitive/menu'

export function ContextMenuExample() {
  return (
    <ContextMenuRoot>
      <ContextMenuTrigger payload="row-1">
        {(props) => <button {...props}>Right click</button>}
      </ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem value="rename">Rename</MenuItem>
        <MenuItem value="duplicate">Duplicate</MenuItem>
      </ContextMenuContent>
    </ContextMenuRoot>
  )
}
```

