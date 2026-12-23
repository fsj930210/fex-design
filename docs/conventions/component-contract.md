# 组件契约（五框架 × Primitive/UI）

这是仓库最重要的组件规范。写任何组件、示例、API 或做评审前必读。

## 1. 一份契约，十份实现

React、Vue、Solid、Svelte、Angular 的同一组件，加上 Primitive 与 UI 两层，视为**同一个产品契约**。检查与修改范围必须覆盖：core 逻辑、Primitive、UI、组件专属逻辑层、框架公共 hook/composable/primitive/store/signal、公开入口、示例、Preview 注册、docs API。禁止只改 Primitive 或只保证 UI 包装后正确。

## 2. "一致"指什么

"实现完全一致"指**相同输入、状态和事件序列产生相同的状态变化、分支选择、输出、回调时机和可观察结果**，不能只比较名称、签名或静态截图。

必须逐项对齐：

- 默认值，`undefined` / `null` / `false` / `0` / 空字符串 / 空数组语义
- 初始状态、受控与非受控判断、参数更新、条件分支可达性
- 禁用 / 只读 / loading、事件取消、清除、键盘与指针行为、边界值
- 事件参数与通知次数、派生数据、ARIA 与 data 属性
- 用户传入的 class/style、原生属性和元素引用的透传与合并顺序

禁止某框架写死状态或默认值，禁止某框架读取最新参数而另一个只读初始化快照。

**允许不同的部分仅限框架原生表达**：生命周期、DOM 获取、元素绑定、响应式订阅与清理、原生属性/事件/slot/snippet/content projection 的写法。业务逻辑不得不同。不得为追求源码外观一致而机械翻译 React 的组织方式，也不得用"框架不同"解释业务分支差异。

## 3. Props / API 一致

同一组件在五框架的公开 API 表达同一契约：

- 语义 props、语义事件、默认值、受控约定、CSS 变量、语义部件对齐。
- 基于原生元素的组件优先继承/透传该元素的原生属性和事件，不得把 `click`、`focus`、`blur`、`keydown`、`aria-*` 逐项重声明为组件 API。React 用原生元素 Props/ref，Vue 用 attrs 与 template ref expose，Solid 用 JSX 原生属性/ref，Svelte 用元素 attributes 与 bindable ref，Angular 用原生元素宿主与公开 element。只有新增的语义属性、语义事件，或确实需要拦截加工的原生事件才显式声明。
- 逻辑层独立消费与内置组件消费必须遵守同一契约。禁用、只读、已取消事件和边界约束不能只靠 UI 的 disabled 属性或包装器拦截；公开逻辑入口同样要正确处理。
- 框架适配不得偷偷改变 core 的默认值或绕过共享算法。

## 4. Demo 一致性（五框架）

同一组件同一场景的 Demo，无论业务逻辑还是样式都必须一致：

- 示例 id、顺序、标题、说明、数据、初始值、选项顺序、布局、尺寸、间距、颜色、文案、可操作控件、交互步骤、状态反馈和事件结果全部相同。
- 相同输入和操作必须产生相同的状态、事件与反馈。
- 仅允许各框架原生语法、响应式绑定、引用、生命周期和 DOM 获取方式的等价表达不同。禁止某框架演示真实逻辑、另一框架写死结果或删去控件，也不能把缺失能力当作框架差异。
- 本规范适用于所有组件；新增或修改跨框架 Demo 时必须同步对应场景。

## 5. Demo 一致性（UI / Primitive）

同一场景同时有 UI 和 Primitive Demo 时，两者的样式、布局和可观察行为必须一致：

- **UI 只是 Primitive 的快捷封装**，只提供推荐组合写法，不得增加额外业务逻辑、状态或默认样式，也不得自己重写一遍 Primitive 的实现。UI 是已经拼装好的成品，Primitive 是需要手工组合的零件。
- UI 不是 Primitive 的简单 re-export：它要复用同一份共享样式实现，不得为 UI 和 Primitive 分别维护样式，也不得用 Demo 专属 CSS 掩盖组件差异。
- 写 UI 示例时，**从对应 Primitive 示例逐字复制后改写**：把其中**每一个组件库组件**从 Primitive 层换成 UI 层的对应组件——四件套（`XxxRoot` / `XxxControl` / `XxxIndicator` / `XxxLabel`）换成单个 UI 组件（如 `<Radio>` / `<RadioGroup options>` / `<Checkbox>` / `<Input>` / `<Select>` / `<Pagination>`），`<TableRoot><TableHeader>…` 连同 `useTable` 拼装逻辑换成数据驱动的 `<Table columns data>`。替换的是组件组合本身，不是只换 import 路径。
- **凡是非组件库的内容一律原样保留**：原生 DOM 结构（`<div>` / `<table>` / `<tr>` / `<td>` / `<label>`）、文案、状态变量、事件反馈、菜单数据、禁用项、class、style、间距、尺寸、方向、CSS 变量和结构化样式全部逐字不动。
- **分层导入是硬规则，无例外**：Primitive 示例只能从 `@fex-design/react/primitive/*` 导入组件库组件，UI 示例只能从 `@fex-design/react/ui/*` 导入。UI 示例中出现 `primitive/*` 导入即为缺陷——读者会整段复制示例，两层 API 混用会导致混乱。不得为了让示例编译而在 UI 入口 re-export Primitive 零件；UI 层确实没有对应快捷组件的场景不接 UI，只保留 Primitive。
- 不要求每个 UI Demo 都新增 Primitive 对照；结构化样式等仅适用于 UI 的场景可以只有 UI Demo，但已有两层的场景必须保持一致。

## 5.1 UI 层的实现边界

UI 层是 Primitive 的**快捷组合层**。实现层与示例层各有一条独立约束，不能互相套用：

- **实现层**（`src/ui/**` 的组件代码）：UI 必须组合 Primitive 部件，**不得自造 DOM**。
- **示例层**（`src/ui/**/examples/**` 的 Demo 代码）：UI 示例必须走 **UI 公开入口**，**不得直接 import Primitive**。

### 实现层：必须组合 Primitive 部件，不得自造 DOM

- UI 组件通过组合 Primitive 部件实现，**这是 UI 正确 import Primitive 的方式**。所有 Primitive 部件从对应 Primitive 公开入口导入，不导入 Primitive 私有文件或内部 context。
- **不得自造 DOM**。判定标准是渲染等价性，不是名字相似：
  - Primitive 有 `AlertTitle`（渲染 `div[data-slot="alert-title"]`）时，UI 不得自己写 `<div data-slot="alert-title">`。用 `AlertTitle` 组合，或改用 UI 的结构化 props（`title` / `description`）由 UI 内部组合该部件。
  - Primitive 有 `BadgeDot`、`ButtonIcon`、`AlertIcon` 等原子部件时，UI 用它们组合，不手写等价元素。
- **如果组合 Primitive 无法满足需求，说明 Primitive 缺件**：应把缺失的部件补到 Primitive，由 UI 组合它；不得在 UI 里自己造一个替代品。发现 Primitive 缺件时，先改 Primitive 再改 UI。
- **UI 是不是 re-export，取决于 Primitive 该组件有没有自己的组合逻辑**：
  - Primitive 组件**没有独立逻辑**（纯样式渲染、无状态、无交互协议，如 `AspectRatio`、`Separator`、`Kbd`）时，UI 入口直接 `export ... from primitive/...` 是正确的。UI 层此时不提供额外快捷组合，re-export 就是它的完整职责。
  - Primitive 组件**有独立逻辑**（状态机、键盘导航、选择模型、弹层协议、受控/非受控等）时，UI 必须自己组合出快捷组合入口，不能只 re-export 原始部件——否则 UI 层等于没做事，用户还得自己拼 Primitive 部件。
- 结构化样式 API（`classNames` / `styles` / `partClassName` / `partStyle`）只影响样式，不改变 DOM 结构；UI 不得因为支持结构化样式就另建一套与 Primitive 不同的 DOM。

### 实现层：不得新增逻辑

- UI 不得新增业务逻辑、请求、权限判断、额外状态、状态机或对 core 的第二套实现。
- 允许的唯一额外行为是**组合所必需的胶水**：把 UI props 映射到 Primitive props、透传事件回调、合并 class/style、选择内置图标。这些胶水不得改变共享契约。
- UI 层允许有 UI 专属的**组合逻辑**（例如把 `title` + `description` + `icon` 映射成 Primitive 部件序列），但它只是对 Primitive 的组合，不重新实现行为。
- UI 层需要真正的行为能力（受控/非受控、键盘导航、焦点管理、选择模型、弹层协议、复杂 ARIA）时，该能力属于 Primitive 或 core，UI 只负责暴露快捷入口。
- **UI 不得自己创建应用根**。命令式/静态 API（`alert()`、`confirm()`、`destroyAll()` 这类脱离声明式调用、直接返回句柄的接口）如果需要脱离组件树渲染，其**逻辑部分放 core**（如 `createDialogRequest`，只依赖 core store、零框架依赖），**渲染宿主属框架适配层**（React `createRoot`、Solid `render`、Vue `createApp`、Angular `ApplicationRef`），放在组件包的框架适配目录或应用层，**不放 UI 层**。UI 层是组件的快捷组合，不承担应用级挂载职责。
- 命令式 API 的公开句柄类型（如 `DialogRequestHandle`）随其所属层导出，不在 UI 层额外包装出第二套类型。

### 示例层：UI 示例走 UI 公开入口

- UI 示例从 UI 公开入口导入组件（如 `@fex-design/react/ui/alert`），**不直接 import Primitive**（如 `@fex-design/react/primitive/alert`）。
- UI 示例不得直接 re-export Primitive 示例文件（如 `export { Basic } from '@fex-design/react/primitive/kbd/examples/basic'`）。UI 示例必须是自己写的代码，体现 UI 公开入口的用法；这正是「UI 示例从 Primitive 示例复制后改写」要达到的结果——复制的是场景和结构，不是转发同一个文件。
- **类型可以 re-export**：UI 入口可以直接 `export type { X } from '@fex-design/<fw>/primitive/<component>'`，把 Primitive 的公开类型转出给 UI 使用方。类型不产生运行时 DOM，不违反「不直接 import Primitive 组件」。示例需要这些类型时，从 **UI 入口**取，不要绕到 Primitive 入口。
- 需要用到 Primitive 的**运行时部件**但 UI 未暴露快捷组合时，**说明 UI 层缺这个快捷组合**：补 UI 入口，而不是在示例里绕道引 Primitive。
- **Primitive 示例反过来允许 import UI**：Primitive 层的 Demo 可以用仓库已有的 UI 组件作为演示控件（如表单示例里放一个 Button）。这条只在示例层成立，实现层一律禁止。

### 依赖方向

- **实现层禁止 Primitive → UI**。Primitive 组件实现文件不得 import 任何 UI 组件。需要 Spinner、Button、Checkbox 等基础控件时，Primitive 用自己的原子部件或 core，UI 再反向组合 Primitive。

## 6. core 与框架适配的分工

- 无框架的**状态机、校验、选择/过滤/排序/归一化、边界计算和交互规则**由 core 或既有共享工具承担，五框架消费同一实现；只有响应式与 DOM 边界留在框架适配层。
- 同类能力五框架都会用时，先抽纯逻辑、类型和算法到 `packages/@fex-design/core` 或 `packages/@fex-design/utils`。
- 纯展示组件若没有跨框架共享的状态机、算法、交互协议、数据转换或复杂可访问性行为，不要为了"统一"强行建 core。
- 只有当展示组件演进到必须跨框架一致的行为逻辑时才引入 core，例如受控/非受控、键盘导航、选择模型、焦点管理、弹层协议、复杂 ARIA 或非平凡 variant 计算。
- 复杂组件在 core 维护可变状态时，统一用可复用的 core store/subscription 基础设施（`getSnapshot` / `subscribe` / `setSnapshot` / `updateSnapshot`），不要每个组件重复实现发布订阅。各框架包再沉淀统一的适配层把 core store 桥接到本框架响应式系统。core store 只通知"快照已变化"，业务语义通过明确的 controller action 和纯 reducer 表达，不要做成事件总线。

## 7. 组件族与子路径

- 同一组件族的 Primitive 部件、UI 组合、公开逻辑能力和公开子路径逐一对应。任何能力增删或修复，沿五框架调用链核对上层包装器、默认参数、事件转发、属性透传和入口导出，禁止只修报错文件或单个调用方。
- 组合型 Primitive 含多个公开部件时，容器用 `*Root` 命名（如 `ContextMenuRoot`），裸名（如 `ContextMenu`）留给 UI 层。初始开发阶段不加裸名别名或重复入口。
- 物理文件组织与子路径导出见 [code-organization.md](./code-organization.md)。

## 8. 完成门禁

- 文档 API 反映当前公开实现；公共能力、默认值、事件参数与触发条件、语义部件、class/style 合并规则、受控约定和示例目录采用统一结构与顺序。
- 排查时以 docs 当前组件清单建立五框架 × Primitive/UI/逻辑层/示例/API 覆盖记录，逐组件记录证据。抽样、搜索无匹配、语法解析、导入可解析或生成成功都不能替代完整行为核对。
- 只有完成所声明范围的检查和修复，才能声明一致；明确区分源码结论与运行结论。
- 验证手段的授权边界见 [verification.md](./verification.md)。
