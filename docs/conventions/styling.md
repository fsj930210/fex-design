# 样式规范

## 复用与归属

- 写 UI 前先查 `packages/@fex-design/*` 和当前 app 的 `src/components` 是否已有可复用组件，特别是按钮、弹窗、表单项、表格、布局类组件。已有组件必须复用，不手写替代品。
- 样式优先用 `@fex-design/styles` 的全局变量、主题、工具类和既有 CSS 分层；不在业务组件中复制大段主题色、阴影、间距规则。
- `packages/@fex-design/components/*` 的 UI 组件实现文件**不直接写具体 Tailwind 样式**。默认样式、尺寸、variant、状态样式、slot 样式统一放 `packages/@fex-design/components/styles/src/<component>.ts`，用 `class-variance-authority` 导出类似 `buttonClassName` 的生成函数，框架组件只调用这些函数（导入形如 `@fex-design/components-styles/button`）。
- 必须用 `@fex-design/utils` 的 `cn` 显式合并用户传入的 `class` / `className`，不依赖 `cva` 或框架隐式合并。
- 样式模块新增后同步在 `components/styles/package.json` 的 `exports` 暴露文件级子路径（如 `./button`），只能从公开子路径导入，不导入 `src/**`。
- 新增组件样式前先参考 `components/styles/src/button.ts`：基础 class 用数组拼接，variant/size/effect 用 `cva` 表达。

## spacing 与尺寸

- 页面级布局、组件之间、示例区块之间的 padding/margin/gap 用系统 spacing token，受密度策略影响。
- 组件内部规格化尺寸和间距（Button 高度、内部 px/gap、Card 的 content inset/header gap/footer padding）按组件设计规格用固定值或组件私有 CSS 变量，不直接绑 `--space-*`，避免切 density 后基础组件被动变形。
- spacing class 用最简表达：四边相同写 `p-space-*`，横纵不同才写 `px-space-* py-space-*`，单边不同才写具体方向。
- 默认圆角用 `rounded-md` / `var(--radius-md)`（当前 8px）；Button、Input、Select、Textarea、Card、Dialog、Popover、Dropdown、Sheet 等基础控件默认都用 md。只有明确设计规格或特殊场景才局部覆盖。

## LTR / RTL

- 所有新增或修改的组件必须同时支持并验证 LTR 与 RTL。方向 API 用逻辑值 `start` / `end`；样式用 `ms` / `me`、`ps` / `pe`、`start` / `end`、逻辑圆角和 `rtl:` 变体；禁止新增 `left` / `right` 方向枚举或只在 LTR 正确的物理方向布局。
- 原生宿主透传 `dir="ltr"` / `dir="rtl"`；组合组件的图标位置、键盘方向、弹层定位和连接边框随方向正确镜像。
- 方向 API 在五框架保持同名同语义。

## 动效与背景

- 基础控件可选装饰动效默认关闭。空闲状态下无限循环且不表达业务状态的动画不进入公共 effect API；loading 等状态动画可在对应状态期间运行。
- hover 动效必须提供 `focus-visible` 等键盘等价反馈，并尊重 `prefers-reduced-motion`。
- 样式命名和组件结构支持扩展，不依赖脆弱的深层选择器覆盖。
- 管理后台界面以信息密度、可扫描性、稳定布局和可维护交互为先，不做营销页式大面积装饰。

## 结构化样式 API

- `ui` 层结构化 API 优先用显式对象形态承载部件级样式与状态，如 `partClassName`、`partStyle`、`slotProps`。
- `ui` 组件暴露多个部件的 class/style 时**必须用结构化对象**，不新增 `headerClassName`、`contentClassName`、`footerClassName`、`headerStyle` 这类扁平 props。统一用 `className={{ header, content, footer }}` / `class={{ header, content, footer }}`、`style={{ header, content, footer }}`、`partClassName`、`partStyle` 等对象形态，命名按框架习惯保持一致。
- primitive 层优先只承载宿主元素 class/style 合并，复杂部件定制放 ui 层。
- Svelte 5 特例：模板属性表达式天然处于细粒度响应作用域。简单类名合并（如 `cn(...)`）或仅单处使用的轻量派生属性直接在模板内联写（`class={cn(baseClassName, className)}`），不在 `<script>` 额外声明无复用价值的 `$derived`；只有当派生值在模板多处复用、计算昂贵或参与 `<script>` 其他逻辑时才提取。
