# Listbox UI 设计

## 目标与边界

Listbox UI 是 Listbox Primitive 的**单个数据驱动快捷组件**。调用方只写：

```tsx
<Listbox options={options} defaultValue="react" />
```

组件内部用本框架的 Listbox Primitive 部件拼好 Root / Group / GroupLabel / Item / ItemLabel / ItemIndicator，把 `options` 里的数据映射成条目。UI **不**创建第二套选中状态、不重新实现键盘/焦点/ARIA、不重新实现条目点击逻辑，**也不自己造 DOM 结构或内容包裹层**。

Primitive 继续负责全部行为与语义：`role="listbox"` / `role="option"`、`aria-selected` / `aria-multiselectable` / `aria-orientation`、单选多选、禁用、Enter/Space 选中、方向、受控与非受控状态。UI 只做数据到 Primitive 部件的映射和结构化样式。

这条边界与仓库现有 UI 一致：

- `Select` UI 是单个 `Select`，接收 `options` + `fieldNames`，内部组合 Select Primitive；
- `Dropdown` UI 是单个 `Dropdown`，`items` 直接复用 Menu UI 的数据契约；
- `Dialog` / `Calendar` UI 是单个快捷组件，内部组合各自 Primitive 部件。

## 反例：当前实现为什么不对

当前磁盘上的 UI 实现把 Primitive 的部件原样搬进 UI 并逐层导出，`ListboxItem` 还自带 `title` / `description` / `leading` / `indicator` props，让调用方在 UI 里继续手写部件：

```tsx
// 错误：UI 退化成让调用方拼装部件
import { ListboxRoot, ListboxGroup, ListboxGroupLabel, ListboxItem } from '@fex-design/react/ui/listbox'

<ListboxRoot>
  <ListboxGroup>
    <ListboxGroupLabel>框架</ListboxGroupLabel>
    <ListboxItem value="react" title="React" description="声明式组件" />
  </ListboxGroup>
</ListboxRoot>
```

问题：

1. UI 没有提供"快捷"价值，调用方代码量和 Primitive 几乎一样。
2. `title` / `description` / `leading` 不是 Primitive 的概念，做成 `ListboxItem` props 等于在 UI 里造一套没有部件承接的私有 DOM 结构。
3. 导出面把 `ListboxRoot` / `ListboxGroup` / `ListboxGroupLabel` / `ListboxItem` / `ListboxItemIndicator` 全暴露出去，调用方分不清该用哪层。
4. 与 Select / Dropdown / Dialog / Calendar 的 UI 范式不一致。

本设计推翻该实现，按下面的契约重写。

## 新增的 Primitive 部件：ListboxItemLabel

label 是条目的主内容，类型是 `FrameworkNode`（React `ReactNode` / Vue slot / Solid `JSX.Element` / Svelte `Snippet` / Angular `TemplateRef`），可以放图标、头像、富文本或任意 JSX——它不是纯文本。因此 label 需要自己的 Primitive 部件承接，命名用 `ListboxItemLabel`，**不用 `ListboxItemText`**：`Text` 会被误读成"只能放纯文本"，与它的实际能力不符。

`ListboxItemLabel` 的契约：

- 传输 `FrameworkNode` 内容，继承原生元素 props（`span` 或等价容器）；
- 与 `ListboxItemIndicator` 同款：调用 `useListboxContext('ListboxItemLabel')` 校验必须在 `ListboxRoot` 内，写 `data-slot="listbox-item-label"`，套默认样式类；
- 自身不读、不缓存选中状态；选中/禁用/高亮样式由父级 `ListboxItem` 的 `data-selected` / `data-disabled` / `data-highlighted` 配合 `group-data-*` 控制，与 `ListboxItemIndicator` 现有做法一致；
- 从 `@fex-design/<framework>/primitive/listbox` 具名导出，与其余部件同级。

**Primitive 只新增这一个部件。** 不新增 `ListboxItemDescription`、`ListboxItemLeading` 或任何其他内容部件——理由见下。

## 默认结构

UI 内部渲染结构（调用方不直接拼装）：

```text
Listbox（UI 快捷组件）
└─ ListboxRoot              （Primitive，承载状态与语义）
   └─ ListboxGroup[]        （Primitive，存在分组时才渲染）
      ├─ ListboxGroupLabel  （Primitive，分组标题）
      └─ ListboxItem[]      （Primitive，由 options 映射）
         ├─ ListboxItemLabel      （Primitive，options[].label）
         └─ ListboxItemIndicator  （Primitive，默认勾选图标）
```

无分组时 Group 层不渲染，Item 直接挂在 Root 下。每个节点都是 Primitive 的真实部件，UI 不复刻 DOM 与 ARIA。`options[].label` 直接成为 `ListboxItemLabel` 的 children，不经过任何 UI 自建的包裹层。

## UI 公开 API

### 组件

五框架统一只提供**一个**公开组件 `Listbox`（`ListboxRoot` 不作为 UI 的公开别名导出）。需要完全手动组合的调用方直接使用 `@fex-design/<framework>/primitive/listbox`。

### Props

```ts
interface ListboxProps<TItem extends object = ListboxOption>
  extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue' | 'onChange'> {
  /** 选项数据，必填。UI 的数据入口。 */
  options: readonly TItem[]
  /** 字段映射，复用与 Select 相同的语义。默认 value:'value', label:'label'。 */
  fieldNames?: ListboxFieldNames<TItem>

  // 与 Primitive 同名的状态 props，语义与事件参数完全一致
  value?: SelectionValue | SelectionValue[]
  defaultValue?: SelectionValue | SelectionValue[]
  multiple?: boolean
  disabled?: boolean
  orientation?: ListboxOrientation
  variant?: 'default' | 'card'
  onChange?: (value: SelectionValue | SelectionValue[] | undefined, meta: ListboxChangeMeta) => void

  // 结构化样式（见下）
  classNames?: ListboxClassNames
  styles?: ListboxStyles

  // 内容定制：只替换 Primitive 部件的内容，不替换部件本身与行为
  labelRender?: (item: TItem, state: ListboxOptionState) => FrameworkNode
  /** 默认 true（内置 CheckIcon）；false 移除；对象形式提供自定义标记内容。 */
  indicator?: boolean | { render: (item: TItem, state: ListboxOptionState) => FrameworkNode }
}
```

`ListboxOptionState` = `{ selected: boolean; disabled: boolean }`，与 Select 的 `optionRender` 状态参数语义一致。带 `state` 是为了支持依赖选中/禁用态的动态内容；没有动态需求时直接用 `options[].label` 即可。

`indicator` 一个 prop 覆盖三种需求：默认 `true` 用内置 CheckIcon，`false` 整个部件不渲染，`{ render }` 时调用方提供自己的标记内容（仍包在 `ListboxItemIndicator` 里，保留其选中显示逻辑）。开关与内容定制合在同一处，不再拆成「布尔开关 + render 回调」两个 prop。

`variant` 只暴露 `default`（中性行式）和 `card`（卡片）。`grid` 在仓库里没有任何使用；`transfer` 是 Transfer 组件内部写死的紧凑样式（`transfer-default.tsx` 里 `variant="transfer"`），不是普通 Listbox 的可选项，都不进 UI API。

### 不公开的 props

UI 不接受 `children` 作为条目拼装入参。理由：`options` 是唯一数据入口；需要手写结构时应该用 Primitive。这与 `Menu` 允许 `children` 不同——Menu 同时承载任意菜单结构（submenu / separator），Listbox 只有扁平/单层分组选项，`options` 足够表达，避免两套契约并存。

## 数据协议

### 字段映射

与 Select 完全同构，复用 core 的归一化思路：

```ts
interface ListboxFieldNames<TItem> {
  value: keyof TItem
  label: keyof TItem
  /** 可选：禁用字段。默认 'disabled'。 */
  disabled?: keyof TItem
  /** 可选：分组字段。默认 'group'。 */
  group?: keyof TItem
}
interface ListboxOption {
  value: SelectionValue
  label: FrameworkNode
  disabled?: boolean
  group?: string
  data?: unknown
}
```

- `value` / `label` 必填映射，`disabled` / `group` 有合理默认。
- `data` 保留原始数据项，供 `labelRender` / `indicator.render` 使用（Select 的 `SelectOption.data` 同款）。
- **没有 `description` 字段，也没有 `fieldNames.description`。** `label` / `disabled` / `group` 都有真实 Primitive 部件或行为承接；description 没有，因此不进 UI 的数据协议。

### 分组

采用与 Select `normalizeSelectOptions` 相同的嵌套分组结构，UI 内部拍平并在有 `group` 时插入 Group / GroupLabel：

```tsx
const options = [
  {
    label: '主流框架',
    options: [
      { value: 'react', label: 'React' },
      { value: 'vue', label: 'Vue' },
    ],
  },
  {
    label: '轻量方案',
    options: [{ value: 'solid', label: 'Solid' }],
  },
]
<Listbox options={options} />
```

判定规则：含 `options` 子数组的项视为分组，其 `label` 作为 `ListboxGroupLabel`，子项作为 `ListboxItem`；不含 `options` 的项为普通条目。该规则与 Select 一致，调用方学习一次即可用于两个组件。

### 条目内容与 description 的落点

UI 为每个 `ListboxItem` 默认渲染两段，顺序固定：

```text
[ ListboxItemLabel ← options[].label 或 labelRender ]  [ ListboxItemIndicator ← indicator ]
                 必填，任意 FrameworkNode                     默认勾选图标，可替换或移除
```

两个部件都是 Primitive 的，UI 只决定各自渲染什么：

- `ListboxItemLabel`：默认取 `options[].label`；传 `labelRender(item, state)` 时改为渲染它的返回值。因为 `label` 是 `FrameworkNode`，labelRender 的返回值也可以是任意 JSX（两行说明、图标、头像都行），还能按 `state` 动态变化。
- `ListboxItemIndicator`：由 `indicator` 控制。`true`（默认）渲染内置 CheckIcon；`{ render }` 时调用方提供自己的标记内容（仍包在 `ListboxItemIndicator` 里，保留其选中显示逻辑）；`false` 时整个部件不渲染。

**description / leading 等额外内容一律放进 `labelRender` 的返回值，不进 UI API。** 理由：

1. Primitive 没有 `ListboxItemDescription` / `ListboxItemLeading` 部件。UI 若自己包 `span.itemDescription` / `span.itemLeading`，就是在造没有 Primitive 承接的私有 DOM，违反"UI 只是快捷组合、不自己写结构"。
2. `labelRender` 返回值本身就是 `FrameworkNode` 容器内容，两行说明、前置图标都能表达，不需要为纯排版扩 Primitive。成熟库的做法支持这一判断：Radix Select 只有 `ItemText` 一个文本部件，Ark UI Listbox 只有 `ItemText`，React Aria `ListBoxItem` 只有 `textValue` + children；Kobalte 虽有 `ItemLabel` + `ItemDescription`，但那是为了 `aria-describedby` 无障碍连线，本仓库的 `ListboxItem` 用 `role="option"` + 内容作为可访问名，没有这套连线需求。
3. 为什么不另设 `itemRender`：它会把整个条目的 children 交给调用方，等于让调用方连 indicator 和两段结构一起重拼，退化成直接用 Primitive；`labelRender` + `indicator` 已覆盖所有展示定制，不需要第三个整体覆盖入口。

## 结构化样式

沿用仓库的对象形态（禁止扁平 `headerClassName` 之类）：

```ts
interface ListboxClassNames {
  root?: string
  group?: string
  groupLabel?: string
  item?: string
  itemLabel?: string
  itemIndicator?: string
}
interface ListboxStyles { /* 同上键，值为框架样式类型 */ }
```

实现上 `ListboxClassNames` / `ListboxStyles` 采用 `Partial<Record<ListboxSemanticPart, ...>>` 形态（与 core 的 `MenuClassNames` 同款），使 `exactOptionalPropertyTypes` 下可选键可显式传 `undefined`。

部件名与实际渲染的 Primitive 部件一一对应，不暴露无法独立定制的虚假部件。`itemContent` / `itemDescription` / `itemLeading` 没有对应 Primitive 部件，已从 API 移除；需要更细的内容自定义请用 `labelRender`。`semantic-styles` 示例展示用 `classNames` / `styles` 覆盖 `item`、`itemLabel`、`itemIndicator`。无新增 CSS 变量；外观控制继续用 Listbox Primitive 现有的 `--listbox-*` 变量和 `variant`。

## 事件与状态契约

UI 不包装 Primitive 事件：

- `value` / `defaultValue` / `multiple` / `disabled` / `orientation` / `onChange` 直接透传 Primitive Root，`onChange` 参数（value + `ListboxChangeMeta`）一字不改。
- Vue / Angular 的 `change` 事件、Solid 的 accessor 回调、Svelte 的事件绑定按各框架惯例表达，但参数结构相同。
- `labelRender` / `indicator.render` 是纯展示回调，不触发额外状态变更。

## 五框架实现要求

| 框架 | 数据映射与定制表达 |
| ---- | ------------------ |
| React | `options` + `labelRender(item, state)` / `indicator.render(item, state)`，返回 `ReactNode`。 |
| Vue | `options` + `field-names`，`#label` / `#indicator` scoped slots，作用域提供 `item` 与 `state`。 |
| Solid | `options` + `labelRender(item, state)` / `indicator.render(item, state)`，返回 `JSX.Element`；组件继承原生 div 属性以透传 `dir` 等。 |
| Svelte | `options` prop + `label` / `indicatorSnippet` snippet，不模拟 React children。 |
| Angular | `options` signal input + `#label` / `#indicator` 模板定制段，作用域提供 `item` 与 `state`；selector 无品牌前缀。 |

各框架的公共行为必须来自同一 core selection controller 和对应框架 Primitive；UI 文件只负责选项归一化、部件映射和展示。React 仅作参考，不把 React 的 props / children / hook 模型翻译到其他框架。五框架的 `ListboxItemLabel` 实现保持一致：校验 context、写 `data-slot`、套默认样式类，不缓存状态。

## 导出面

每个框架 `ui/listbox` 公开入口只导出：

- `Listbox` 组件
- `ListboxProps` / `ListboxOption` / `ListboxFieldNames` / `ListboxClassNames` / `ListboxStyles` / `ListboxOptionState` 类型
- `ListboxChangeMeta` / `ListboxOrientation` 类型（从 core 重导出，便于只从 ui 路径导入）

不导出 `ListboxRoot` / `ListboxGroup` / `ListboxGroupLabel` / `ListboxItem` / `ListboxItemLabel` / `ListboxItemIndicator`。需要这些部件时从 `@fex-design/<framework>/primitive/listbox` 导入；`ListboxItemLabel` 作为新增 Primitive 部件从 primitive 路径具名导出。

## 示例规划

UI 示例与 Primitive 示例使用同一批场景目录，但写法改为数据驱动；辅助 DOM、文案、数据、禁用项、方向、CSS 变量与 Primitive 示例保持一致，唯一差异是核心组件从"组合部件"变成"一个 `Listbox options=...`"。

### 内容规则：单行是默认，两行只在自定义渲染场景出现

**除 `custom-item` 外的所有场景，条目内容都是单行 label**，不出现 `description`，也不需要 `labelRender`：

- Primitive 示例：条目内容用 `ListboxItemLabel` 部件承接，内容就是 label 文本本身；
- UI 示例：直接写 `options`，不传 `labelRender`，`options[].label` 原样进入 `ListboxItemLabel`。

这样基础场景才看得出"UI 是快捷组合"——`basic` 的 UI 写法应当比 Primitive 明显更短，而不是两者都要手写两行结构。

**只有 `custom-item` 演示自定义渲染时，才出现两行内容（主文本 + 描述）**：这个场景的演示目的就是"调用方可以自行决定 label 段渲染什么"，此时用 `description` 说明各条目演示的差异，与其余场景形成明确对比。两行内容放在 `labelRender` 的返回值里（UI）或 `ListboxItemLabel` 的 children 里（Primitive）。

`custom-item` 拆成三个分组，每组一个列表、一个定制点，两层结构逐项对应：

| 分组 | Primitive | UI（React / Solid） | UI（Vue / Svelte / Angular） |
| --- | --- | --- | --- |
| 自定义内容 | `ListboxItemLabel` 内两行 | `labelRender` 返回两行 | `#label` / `label` snippet / `#label` 模板 |
| 自定义标记 | `ListboxItemIndicator` 内自定义 svg | `indicator={{ render }}` | `#indicator` slot / `indicatorSnippet` / `#indicator` 模板 |
| 移除标记 | 不渲染 `ListboxItemIndicator` | `indicator={false}` | `:indicator="false"` / `indicator={false}` / `[indicator]="false"` |

不能把"默认勾选"和"自定义标记"放在同一个列表里：UI 的 `indicator` 是组件级 prop（React / Solid 为 `indicator.render` 回调，Vue / Svelte / Angular 为 slot / snippet / 模板），一旦提供就作用于整个列表，没有"某条回退默认"的表达方式；拆成三组后五框架都能 1:1 对齐。

场景（共 11 个，最后一个为 UI 独有）：

1. `basic` — 单选，`options` 数据 + 默认勾选标记。
2. `group` — 嵌套分组 `options`。
3. `multiple` — `multiple` 多选。
4. `controlled` — 外部按钮改受控值并显示反馈。
5. `custom-item` — `labelRender` 定制两行内容，`indicator` 用 `{ render }` 自定义标记并演示 `false` 移除。
6. `orientation` — 横向排列。
7. `variant` — 默认中性 vs `variant="card"`。
8. `states` — 未选中 / 已选中 / 禁用 / 禁用且选中 / 整体禁用。
9. `direction` — LTR 与 RTL。
10. `css-variables` — 实例级 `--listbox-*`。
11. `semantic-styles` — `classNames` / `styles` 覆盖 `item` / `itemLabel` / `itemIndicator`（UI 独有）。

交付时同步更新：`docs/shared/src/listbox-manifest.ts` 的 `ui` 段、`docs/api/ui/listbox.json`、`docs/api/primitive/listbox.json`（新增 `ListboxItemLabel`）、五框架 `ui/listbox/examples/*` 与 `primitive/listbox` 的 `ListboxItemLabel`、组件 `listbox.md`，并重跑生成脚本与定向校验。

## 验收

- 每个场景五框架的实际 DOM、选中态、焦点、事件反馈和视觉与 Primitive 对应场景一致。
- UI 只暴露一个组件入口，不泄露 Primitive 部件。
- `description` / `leading` 不出现在 UI 的数据协议、props 或 `classNames` 中；两行内容由 `labelRender` 表达。
- 内容定制只有 `labelRender` / `indicator` 两个入口，没有 `itemRender`；`variant` 只有 `default` / `card`。
- label 段由 `ListboxItemLabel` 承接，UI 不自造内容包裹 DOM；`itemLabel` 样式键对应真实 Primitive 部件。
- 品牌前缀零容忍、单文件不超过 300 行、组件/类型具名导出。
