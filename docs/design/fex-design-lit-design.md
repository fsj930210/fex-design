# Fex Design Lit / Web Components Adapter — 完整设计与迁移规范

> 目标：在不重写 `@fex-design/components/styles` 的前提下，为 Fex Design 增加 Lit/Web Components 适配层；与现有 React、Vue、Solid、Svelte、Angular 共用组件语义、CVA class generator 与主题 token。
>
> 适用范围：适配层基础设施 + Button / ButtonIcon / ButtonGroup 的完整迁移样例。其他组件必须按本文的 Adapter 合约迁移；本文不声称仓库中尚未迁移的全部组件已经自动生成。

## 1. 设计目标与硬约束

1. 一个组件语义，多框架 Renderer：组件 API、variants、默认值、状态、`data-*`、样式生成器由共享层定义；框架适配层只处理该框架的 DOM / 生命周期 / 属性 / 事件机制。
2. 复用现有样式：Lit 直接调用 `buttonClassName({ variant, color })`、`buttonIconClassName`、`buttonGroupClassName` 和 `cn()`，不得复制或重写 Tailwind class / CSS variables。
3. 同时支持 Light DOM 与 Shadow DOM，但**应用级只能选择一个模式**。入口分别为 `@fex-design/lit/light` 和 `@fex-design/lit/shadow`，不提供单组件动态切换。
4. 复杂组件可组合：ButtonGroup、Button、ButtonIcon 等可嵌套；跨 Shadow Root 组合状态通过标准 DOM Context Protocol（`@lit/context`）传递，不依赖穿透 Shadow Root 的 CSS 子代选择器。
5. Full class customization：用户能通过 `classes` map 覆盖每个公开内部 slot 的 class；`button-class` 等专用属性只覆盖指定 slot；Host `class` 始终只属于 Web Component host。
6. Web Component 属性和 React 属性语义明确：HTML attribute 负责字符串/布尔可序列化值；复杂对象使用 JS property；事件采用 CustomEvent。
7. Light DOM 迁移保留用户原始节点 identity；Shadow DOM 使用 slot 和 CSS Parts。

## 2. Monorepo 包位置与依赖关系

建议新增 `packages/@fex-design/lit`，包名 `@fex-design/lit`。它是适配层，不替代 `@fex-design/components`、`@fex-design/components-styles` 或 `@fex-design/core`。

```text
packages/@fex-design/
  core/                    # 组件语义、类型、variants/options
  components/
    styles/                # 现有 CVA + Tailwind class generators（不改写）
    react/                 # React renderer
    vue/                   # Vue renderer
    solid/                 # Solid renderer
    svelte/                # Svelte renderer
    angular/               # Angular renderer
  lit/                     # 本设计新增
    src/
      core/                # Adapter runtime
      button/              # Button family renderer
      register.ts
      light.ts
      shadow.ts
      index.ts
```

依赖方向：`@fex-design/lit -> @fex-design/components-styles + @fex-design/utils + lit + @lit/context`。不得从 Lit 包反向依赖 React/Vue/Angular runtime。

## 3. Adapter 架构（核心）

这里的 Adapter 不是“把 JSX 改成 Lit template”这么简单。它是框架间的协议边界，负责把统一的 Fex Component Contract 映射到 Web Components 平台。

### 3.1 分层

| 层 | 职责 | 是否含业务样式 |
|---|---|---|
| Component Contract | 组件 props、默认值、variant/color/size、事件名、slot 名、data 属性、可访问性和表单语义 | 否 |
| Shared Style Adapter | 调用现有 CVA class generator 与 `cn()`，输出 class string | 是，唯一 class 来源 |
| DOM Adapter | Light/Shadow render root、children/slot、host/internal element、CSS Parts | 否 |
| Property Adapter | HTML attribute ↔ JS property、Boolean/Number/enum conversion、reflect | 否 |
| Event Adapter | 原生事件监听、CustomEvent detail、bubbles/composed/cancelable | 否 |
| Form Adapter | ElementInternals、form value、disabled/reset/restore/validity | 否 |
| Composition Adapter | 父子组件上下文、组内方向/connected/位置状态 | 否 |
| Registration Adapter | 固定模式、tag 注册、重复注册保护、SSR 安全 | 否 |

### 3.2 Adapter 的标准接口

每个组件 renderer 必须显式依赖以下能力，不允许组件内部随意实现第二套机制：

```ts
interface FexComponentAdapter {
  readonly mode: 'light' | 'shadow';
  createRenderRoot(host: HTMLElement): HTMLElement | ShadowRoot;
  projectChildren?(host: HTMLElement, target: HTMLElement): void;
  installStyles?(root: ShadowRoot): void;
  resolvePartClass(slot: string, base: string, direct?: string): string;
  emit<T>(host: HTMLElement, name: string, detail: T, init?: CustomEventInit): void;
}
```

当前代码将这些能力拆分为 `FexElement`、`LightDomProjection`、`installShadowStyles`、`resolvePartClass`、`registerFexComponents` 等可测试模块。后续组件只组合这些模块，不创建私有投影/注册/样式方案。

### 3.3 为什么分成两个入口

```ts
import '@fex-design/lit/light';
// 或
import { defineFexShadowComponents } from '@fex-design/lit/shadow';
defineFexShadowComponents({ styles: compiledFexCss });
```

两个入口注册同一组 tag 名称，但注册的是不同 renderer class。不能在同一 document 混用，否则同一 tag 无法注册两次，且 Light/Shadow 的 DOM 和 CSS contract 不同。入口一旦激活就锁定模式；后续尝试切换会抛出明确错误。

## 4. DOM Adapter 设计

### 4.1 Light DOM

- Lit render root 返回 host 本身。
- 在 Lit 首次 render 前 capture 原始 childNodes，渲染后将原节点 append 到实际语义节点（例如 Button 的原生 `<button>`）。
- 节点只移动、不 clone，避免破坏事件监听、引用和框架节点身份。
- MutationObserver 负责把之后 append 到 host 的新增节点移动到内容目标。
- Host `class` 归 host；内部元素用 `button-class` 或 `classes.button`。
- Light DOM 共享页面的主题 token 和 Tailwind CSS，不注入隔离样式。

**节点操作约束**：投影后用户应通过节点自身 `remove()` / `replaceWith()` 或组件公开 API 管理已投影节点。由于真实节点已成为内部按钮的子节点，调用 `host.removeChild(projectedNode)` 不符合其当前 parent 关系。需要框架对接时应使用节点引用，而非假设 projected child 仍是 host 的直接子节点。

### 4.2 Shadow DOM

- 使用 Lit 默认 ShadowRoot。
- 用户 children 通过 `<slot>` 投影；named slot 按组件 contract 定义。
- 内部稳定区域通过 `part` 暴露，如 `button`、`icon`、`group`。
- 外部 CSS 用 `fx-button::part(button)`；内部 Tailwind utilities 和 Fex theme tokens 必须作为编译后的 CSS 注入 ShadowRoot。
- Shadow DOM 的 Tailwind utilities 不会自动从运行时字符串生成。消费者必须让 Tailwind 扫描 Fex class generator / Lit 包源码，并把结果合并到传入 styles 的 CSS 中；动态未知 class 必须 safelist 或提供静态 CSS。

### 4.3 CSS 变量与 Parts

- 保留现有变量名，例如 `--button-color`、`--button-color-foreground`、`--button-color-hover`、`--button-color-soft`、`--button-color-soft-hover`、`--button-color-border`、`--button-height`、`--button-icon-size`、`--button-content-gap`。
- 不新增平行的 `--fx-button-*` 变量体系。
- CSS Parts 是稳定的跨 Shadow DOM 定制面；CSS variables 是主题级 token 面；`classes` 是结构 slot 级 class override 面。

## 5. Property Adapter

### 5.1 映射规则

| 属性类型 | HTML 表达 | JS 表达 | 规则 |
|---|---|---|---|
| enum/string | `variant="solid"` | `el.variant = 'solid'` | attribute 可 reflect |
| boolean | `disabled` / `disabled=""` | `el.disabled = true` | `type: Boolean`，存在即 true |
| number | `spacing="8"` | `el.spacing = 8` | `type: Number` |
| object/map | 不支持 attribute | `el.classes = { button: '...' }` | `attribute: false` |
| callback | 不使用 attribute | `addEventListener()` | CustomEvent |
| native class | `class="host-class"` | `el.className = ...` | 只作用于 host |
| internal class | `button-class="..."` | `el.buttonClass = ...` | 只作用于原生 button |

### 5.2 Attribute kebab-case

DOM API 的 attribute 使用 kebab-case（例如 `button-class`、`data-slot`）；JS property 使用 camelCase（`buttonClass`、`dataSlot`）。`classes` 是对象，只能通过 JS property 传递。Button 同时支持 `buttonProps`（JS property）扩展原生属性；Host 的 `class`、`id`、`style` 保留在 Host。

## 6. Class Adapter 与 Full Override

每个组件声明稳定的 slot key：

```ts
interface ButtonClassMap { button?: string }
interface ButtonIconClassMap { icon?: string }
interface ButtonGroupClassMap { group?: string }
```

优先级是：`cn(baseClass, directPartClass, classes[slot])`。`cn()` 的 tailwind-merge 负责冲突合并；不直接字符串拼接，不使用 host `class` 覆盖内部 slot。

复杂组件需要把每个可定制内部结构列入公开 class map，例如 Dialog 的 `overlay/content/header/title/body/footer/close`。不得暴露临时实现节点；slot key 一旦发布即作为兼容 API 管理。

## 7. Composition Adapter

### 7.1 组合规则

- Primitive 尽量保持单一 DOM 语义：Button 对应一个原生 button；ButtonIcon 对应一个 span；ButtonGroup 对应一个 div。
- Shadow DOM 用 `<slot>` 进行视觉组合；Light DOM 用节点投影。
- 父组件对子组件的状态传递不能依赖跨 Shadow Root 的 `:host` / descendant selector。
- 使用 `@lit/context`（基于 Web Components Context Protocol）传递 group orientation、connected 等树级状态；Group 计算 first/middle/last 并同步到 Button 的 `groupPosition` property。
- Context 是可选上下文：脱离 ButtonGroup 的 Button 仍保持默认行为。

### 7.2 ButtonGroup 组合

React 当前 `buttonGroupClassName` 的 connected 样式依赖直接子节点选择器 `[data-slot=button]`。该选择器不能穿透子 Web Component 的 ShadowRoot，因此 Shadow 模式必须由 Button 消费 ButtonGroup context，并把 group state 映射为内部 data 属性；Group 同时计算 first/middle/last 并写入子 Button 的 `groupPosition`。对应规则放在 `styles/group-composition.css`，该文件在 Light 模式随全局 CSS 引入，在 Shadow 模式合并进每个组件的 Shadow CSS。不得声称原有 descendant selectors 能跨 Shadow Root 生效。

对于真正跨边界的复杂结构，应优先使用 Context，而不是 MutationObserver 读取兄弟节点；只有“相邻项 first/last”这种需要位置的信息才增加明确的 group item position 协议（first/middle/last），并由 group 负责计算。

## 8. Event Adapter

- 保留原生事件：click、focus、blur、keydown 等由原生内部元素产生。
- 组件级语义事件使用 `CustomEvent`，命名采用 `fx-*`，例如 `fx-click`。
- 默认 `bubbles: true`、`composed: true`，使事件可以穿过 Shadow Root 并冒泡到宿主页面。
- `detail` 使用稳定类型，Button click detail 为 `{ originalEvent: MouseEvent }`。
- 事件如果需要取消默认行为，必须显式 `cancelable: true` 并检查 `dispatchEvent()` 返回值；不能默认为可取消。

## 9. Form Adapter

### 9.1 Light DOM

Light DOM Button 的内部原生 `<button>` 位于 host 子树中，但 host 本身不是原生 button。若要作为表单控件参与 FormData，仍应使用 form-associated custom element，而不是依赖内部 button 的 name/value 自动提交。

### 9.2 Shadow DOM

- `static formAssociated = true`。
- 构造器调用 `attachInternals()`。
- 通过 `ElementInternals.setFormValue()` 同步 value；disabled/loading/formDisabled 时不提交。
- 实现 `formDisabledCallback`、`formResetCallback`、`formStateRestoreCallback`。
- submit/reset 由 `internals.form.requestSubmit()` / `internals.form.reset()` 触发，不能让内部 `<button type="submit">` 假装能穿越 ShadowRoot 直接提交外部 form。
- 需要完整支持 required/validity 时，实现 `setValidity()`、`validity`、`validationMessage`、`checkValidity()`、`reportValidity()` 并把 invalid 状态映射到内部原生 button。
- 不支持 ElementInternals 的浏览器只能提供降级行为；发布兼容矩阵必须明确说明。

**重要实现注记**：Button 当前的 `name/value` 在 `type=submit` 时作为提交值；按钮控件不是输入框，不应把普通 `type=button` 的 value 加入 FormData。`formResetCallback` 应恢复定义的初始值，而不是盲目重置空字符串。

## 10. Style Adapter 与 Tailwind 构建

### Light DOM

消费者引入 Fex 全局主题 CSS + Tailwind CSS；Lit 包不再注入一份重复全局样式。

### Shadow DOM

消费者构建一份 `compiledFexCss`，至少包含：
1. Fex Design theme tokens / CSS variables；
2. Button 及其相关组件 class generator 产生的 utilities；
3. 使用者传给 `classes` 的静态 utilities；
4. 所需的 reset/base 样式（注意 ShadowRoot 不继承 document 的 Tailwind preflight）。

将 `styles/group-composition.css` 合并到编译 CSS 后，通过 `defineFexShadowComponents({ styles: compiledFexCss })` 在注册前注入。优先使用 constructable stylesheet (`adoptedStyleSheets`)；不支持时退回 `<style>`。

## 11. Registration Adapter / SSR

- `@fex-design/lit/light` 导入时锁定 Light 并注册 tags。
- `@fex-design/lit/shadow` 由调用方先传 CSS，再注册 tags。
- 同一 document 只允许注册一套相同 tag；冲突直接抛错，不静默使用错误 class。
- `customElements` 不存在时不执行注册，保证模块可被 SSR 环境导入；实际 DOM 连接仅发生在客户端。
- SSR 输出策略由应用的 Web Components SSR 工具决定；本包不伪造 hydration 支持。

## 12. npm 依赖清单

| 包 | 类型 | 用途 | 是否必须 |
|---|---|---|---|
| `lit` | peerDependency | LitElement、html、property decorators、render lifecycle | 是 |
| `@lit/context` | peerDependency | 跨 Shadow Root / Light DOM 组件树传递上下文 | 是（当前 group 实现） |
| `@fex-design/components-styles` | workspace peer | 复用现有 CVA class generators | 是 |
| `@fex-design/utils` | workspace peer | 复用 `cn()` / tailwind-merge | 是 |
| `class-variance-authority` | transitive via styles | 现有 CVA 实现；Lit 包不直接调用 cva | 否（Lit 直接依赖） |
| `clsx` | transitive via utils | `cn()` 内部依赖 | 否（Lit 直接依赖） |
| `tailwind-merge` | transitive via utils | `cn()` 冲突合并 | 否（Lit 直接依赖） |
| `typescript` | devDependency | 编译和声明文件 | 开发必需 |
| `vitest` | devDependency | 单元测试 | 开发必需 |
| `@web/test-runner` + `playwright` | devDependency | 浏览器自定义元素 / Shadow DOM / form 测试 | 开发必需 |
| `vite` | devDependency | 示例/测试构建（如 workspace 已统一构建可移除） | 可选 |

版本范围以包发布时仓库 lockfile 和 peer compatibility 为准；不要在 Lit 包重复安装另一份 `class-variance-authority`、`clsx` 或 `tailwind-merge`。

## 13. Button 迁移完整示例

### 13.1 现有 React 实现（源契约）

```tsx
export function Button({ className, variant = 'outlined', color, ref, type = 'button', loading: _loading, 'data-slot': dataSlot = 'button', ...props }: ButtonProps) {
  return <button {...props} ref={ref} type={type}
    className={cn(buttonClassName({ variant, color }), className)}
    data-variant={variant} data-color={color} data-slot={dataSlot} />
}
```

迁移必须保留：`variant` 默认 `outlined`、`color` 默认值由 CVA `defaultVariants` 决定、`type` 默认 `button`、`data-slot` 默认 `button`。当前 React renderer 实际只调用 `buttonClassName({ variant, color })`；虽然样式生成器还定义了 effect/size variants，但该 React primitive 没有将它们传入 class generator，因此本迁移样例不擅自把 effect/size 加进 Button API。当前 React 版本把 `loading` 解构为 `_loading`，没有渲染 spinner 或改变 disabled 状态；Lit 版本保留该兼容属性但不改变按钮行为。

### 13.2 Lit API 使用

```html
<fx-button variant="solid" color="primary" effect="press" size="md">
  Save
</fx-button>

<fx-button variant="outlined" color="danger" disabled>
  Delete
</fx-button>
```

内部 class：

```ts
const button = document.querySelector('fx-button')! as FxButton;
button.buttonClass = 'rounded-full';
button.classes = { button: 'shadow-md' };
button.buttonProps = { 'aria-label': 'Save changes', title: 'Save' };
```

监听事件：

```ts
button.addEventListener('fx-click', (event) => {
  const detail = (event as CustomEvent<{ originalEvent: MouseEvent }>).detail;
  console.log(detail.originalEvent);
});
```

### 13.3 Button class generator

```ts
const base = buttonClassName({
  variant: this.variant,
  color: this.color,
});
const className = cn(base, this.buttonClass, this.classes.button);
```

此处必须调用共享 styles 包导出，不在 Lit 复制 CVA config。Lit adapter 对 `data-variant`、`data-color` 同步输出，便于现有 CSS selectors 和消费者自动化测试。

### 13.4 ButtonIcon

ButtonIcon 仍是单一 `<span>` primitive：`placement='start'|'end'`，默认 start；`data-icon` 默认 `inline-start` / `inline-end`；class generator 使用 `buttonIconClassName()`；内部覆盖使用 `icon-class` 或 `classes.icon`；Shadow part 为 `icon`。

### 13.5 ButtonGroup

ButtonGroup 仍是单一 `<div role="group">` primitive：`orientation='horizontal'|'vertical'` 默认 horizontal；`spacing=0` 表示 connected；非零 spacing 作为 px gap；内部覆盖使用 `group-class` / `classes.group`；Shadow part 为 `group`。组状态通过 `@lit/context` 发布，Button 消费，不依赖跨 Shadow DOM 的原始 descendant selector。

## 14. 其他组件的迁移模板

每个组件迁移按以下顺序：

1. 从 `@fex-design/core` 找到 props/options 类型和默认值。
2. 从 React/Vue 等现有 renderer 找到实际 DOM 结构、data attributes、ARIA、事件、受控/非受控行为。
3. 找到 `components/styles` 的 CVA generator；不复制 class 列表。
4. 声明 Lit property（enum/string/boolean/number/object），并明确 attribute 名。
5. 创建 `Base` renderer + `Light` / `Shadow` 具体类，继承 `FexLightElement` / `FexShadowElement`。
6. 使用共享 `resolvePartClass()` 处理 base/direct/classes 三层 class。
7. 定义稳定的 `part` 与 `classes` slot map。
8. 通过 Light projection 或 Shadow slot 处理 children。
9. 需要父子状态时定义 Context；不要用无法穿透 ShadowRoot 的 selector。
10. 需要表单语义时复用 Form Adapter，不自行模拟。
11. 加入类型、键盘、ARIA、DOM、事件、主题、Light/Shadow 两模式测试。

## 15. 测试矩阵（发布门槛）

| 维度 | 必测项 |
|---|---|
| Registration | 单模式注册、重复导入、冲突模式报错、SSR import 不触碰 customElements |
| Properties | attribute/property 双向映射、boolean presence、enum 默认值、attribute reflection |
| Class | CVA 输出与 React 一致、`button-class`、`classes.button`、host class 不污染内部按钮 |
| Light DOM | 初始 text/node、动态 append、节点 identity、事件监听保留、reconnect、remove/replace 行为 |
| Shadow DOM | slot、named slot、part、style 注入、constructable stylesheet fallback |
| Composition | ButtonGroup orientation、connected、spacing、ButtonIcon placement、嵌套组件 |
| Events | fx-click detail、bubbles、composed、disabled/loading 阻止行为 |
| Forms | submit/reset、FormData name/value、disabled fieldset、reset 初始值、restore、validation |
| Accessibility | 原生 button keyboard、focus-visible、aria-busy、disabled、group role |
| Build | TypeScript declarations、ESM exports、tree-shaking、Tailwind utility coverage |

## 16. Monorepo 接入步骤

1. 将目录放入 `packages/@fex-design/lit`。
2. 将 package workspace name 加入 pnpm workspace（如 workspace glob 已覆盖 `packages/@fex-design/*` 则无需额外配置）。
3. 检查 `@fex-design/components-styles` 与 `@fex-design/utils` 的真实 package export map；若其 export subpath 不同，只调整 import specifier，不复制实现。
4. 把 `workspace:*` peerDependencies 改成仓库发布策略允许的 peer/dev dependency 组合；若包独立发布，使用实际发布版本范围。
5. 配置 TypeScript build 输出与 CSS asset copy 脚本。
6. 将测试脚本并入 Turbo pipeline；在 Chromium、Firefox、WebKit 跑 browser tests。
7. 将 Lit 文档站示例分别在 Light / Shadow 两种应用入口中构建。

## 17. 已知平台边界与实现说明

- Web Component Host 不是原生 `<button>`，因此 Form Adapter 必须使用 ElementInternals；仅把内部 button 写成 `type=submit` 不够。
- Light DOM projection 将原节点移动进语义元素；这是满足“内容出现在 button 内部”的策略，代价是 host 不再是 projected node 的 parent。
- Tailwind runtime class 不会动态生成 CSS；消费者需在构建时扫描/safelist。
- CSS Parts 只适用于 Shadow DOM；Light DOM 应使用 classes map / 全局 CSS。
- `@lit/context` 只负责数据传递，不会自动解决 group item 的 first/middle/last；如果样式需要位置状态，需显式实现 item position protocol。
- 浏览器对 ElementInternals 的支持和测试环境差异必须纳入兼容矩阵。

## 18. 参考资料

- Lit Shadow DOM：<https://lit.dev/docs/components/shadow-dom/> — slot、renderRoot、Shadow DOM 行为。
- Lit Context：<https://lit.dev/docs/data/context/> — `@lit/context`、Context Protocol、provider/consumer。
- Fex Design 当前 Button renderer：<https://github.com/fsj930210/fex-design/blob/main/packages/@fex-design/components/react/src/primitive/button/button.tsx>
- Fex Design Button types：<https://github.com/fsj930210/fex-design/blob/main/packages/@fex-design/components/react/src/primitive/button/button.types.ts>
- Fex Design Button styles：<https://github.com/fsj930210/fex-design/blob/main/packages/@fex-design/components/styles/src/button.ts>

---

## Appendix A — 代码与文档一致性

本目录中的 `src` 是 adapter runtime 和 Button family 的实现源文件；`DESIGN.md` 是规范。发布前需要在真实 monorepo 中验证 workspace import/export、TypeScript 编译和浏览器行为。尤其是 Form Associated Custom Element 的 submit/reset/restore/validation 需要浏览器集成测试后才能宣称完整兼容。
