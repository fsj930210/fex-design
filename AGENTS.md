# AGENTS.md

## 规范入口（必读）

本仓库的开发规范统一放在 `docs/conventions/`，是唯一事实源。AGENTS.md 只保留仓库定位、硬门禁和索引，不复制规范正文。

- **写/改组件、示例、API 或做相关评审前，先读 [`docs/conventions/README.md`](docs/conventions/README.md)**，再按任务读取对应文档；不要一次全读。
- 改规范只改 `docs/conventions/` 对应文件，不要再同步到 skill 或本文件。skill 只有一份正文在 `docs/skills/<name>/SKILL.md`，`.agents/skills/` 与 `.workbuddy/skills/` 下同名目录只是引用入口，不要往入口里补规则。
- 规范与现有代码冲突时以规范为准并修正代码；规范本身过时时先更新 `docs/conventions/` 再执行。

| 任务 | 必读 |
| --- | --- |
| 写/改组件、示例、API | `component-contract.md`（五框架一致、UI/Primitive 一致、UI 是快捷封装）、`code-organization.md`、`event-first.md`、`styling.md`、`typescript-api.md`、`docs-pipeline.md` |
| 只做某个框架 | 上表通用规范 + `frameworks/<target>.md` |
| 代码评审 | `component-review` skill + `verification.md` 及相关规范 |
| 浏览器/DOM 验收 | `verification.md` + `browser-parity-verification` skill |
| 新组件规划 | `component-plan` skill（场景矩阵、文件归属） |

## 组件交付阶段 skill（按需单点调用，不强制顺序）

组件交付拆成独立阶段 skill，人在哪个阶段就调哪个，不必从头走到尾。每个 skill 自包含该阶段的规范引用、执行步骤、自检门禁和人工确认点，并写明前提假设。

| 阶段 | skill | 前提 |
| --- | --- | --- |
| 规划 | `component-plan` | 无 |
| Primitive 文档 | `primitive-docs` | 已规划 |
| Primitive 代码 | `primitive-code` | 文档已定稿 |
| Primitive 示例 | `primitive-examples` | Primitive 代码就绪 |
| UI 文档 | `ui-docs` | Primitive 已定稿 |
| UI 代码 | `ui-code` | UI 文档已定稿 |
| UI 示例 | `ui-examples` | UI 代码就绪、对应 Primitive 示例存在 |
| 文档系统接入 | `docs-integration` | 实现与示例就绪 |
| 浏览器验收 | `browser-parity-verification` | 示例可运行 |

`component-review`（评审既有代码）与 `browser-parity-verification`（浏览器验收）不绑定交付阶段，可在任意阶段单独调用。旧的 `component-delivery-workflow`、`cross-framework-parity`、`component-implementation` 已移除：前者的顺序约束与实际工作方式冲突，后两者的规则与流程已被上面 8 个阶段 skill 和 `docs/conventions/` 完整覆盖。

## 硬门禁（违反即不得声明完成）

- **品牌前缀零容忍**：新增或修改的组件、指令、图标、示例组件、测试宿主、文档代码和生成源码中，禁止公开 `FexXxx`、`fex-xxx`、`fexXxx`；Icon、内部示例 selector、演示模板同样适用。包名 `@fex-design/*` 不算组件公开名。唯一允许的是实现文件内不向外暴露的局部 import alias，如 `Button as PrimitiveButton`。完成任务前扫描本次改动文件，仍有品牌前缀就不得声明完成，不得以"仅内部使用""只是示例"作为例外。
- 组件公开入口统一具名导出，禁止 `export default` 或把内部默认导出透出为公开默认导出（Vue SFC / Svelte 的内部默认导出只能在同目录入口转成具名导出）。组件级 `index.ts` 严禁 `export *`。
- 组件定义名和公开导出名一律裸名称（`Button`、`Dialog`），层级只由目录、Registry target 和导入路径表达。
- 单个代码文件不超过 300 行（空行与纯注释不计）。

## 组件开发铁律（写组件时直接生效，完整版见 component-contract.md）

- **五框架 + Primitive/UI 是同一份契约**：行为、props、默认值、事件、ARIA、键盘、状态反馈一致；差异仅限框架原生生命周期、响应式、DOM 获取、模板/slot 表达。禁止用"框架不同"解释业务分支差异。
- **同一场景 Demo 全一致**：id、顺序、文案、数据、布局、间距、尺寸、颜色、控件、交互步骤、状态与事件反馈全部相同。
- **UI 示例从 Primitive 示例复制后改写**：只把 Primitive 部件组合换成 UI 快捷组件，其他辅助 DOM、文案、状态、事件、class、style、间距、方向、CSS 变量一律不动。
- **UI 是 Primitive 的快捷封装**：UI 通过组合 Primitive 部件实现（**import Primitive 是正确做法**），复用同一份 core 状态和共享样式，不是重写实现。
- **UI 能不能 re-export，看 Primitive 该组件有没有自己的组合逻辑**：纯样式渲染、无状态、无交互协议的组件（`AspectRatio`、`Separator`、`Kbd`），UI 入口直接 re-export 是正确的；有状态机、键盘导航、选择模型、弹层协议等独立逻辑的组件，UI 必须自己组合快捷组合入口，不能只 re-export 原始部件。
- **UI 实现不得自造 DOM**：Primitive 已提供等价部件时（Primitive 有 `AlertTitle`），必须组合该部件或用 UI props 让内部组合，不得手写等价的 `<div data-slot="alert-title">`。若组合 Primitive 无法满足需求，说明 **Primitive 缺件**——先补 Primitive，再由 UI 组合，不得在 UI 里造替代品。
- **UI 示例走 UI 公开入口**：UI 示例只 import UI 入口（如 `@fex-design/react/ui/alert`），不直接 import Primitive 组件，也不 re-export Primitive 示例文件。类型从 UI 入口取（UI 入口会 re-export Primitive 的公开类型）。
- **UI 不得新增逻辑**：不引入业务逻辑、请求、权限判断、额外状态或第二套 state store。唯一允许的是组合胶水——props 映射到 Primitive、事件回调透传、class/style 合并、内置图标选择。
- **UI 不得自建应用根**：命令式/静态 API（`alert()`、`confirm()`、`destroyAll()` 这类返回句柄的接口）逻辑放 core，渲染宿主放框架适配层（React `createRoot` / Solid `render` / Vue `createApp` / Angular `ApplicationRef`），不放 UI 层。
- **逻辑先落 core，框架只做适配**；业务逻辑走事件回调，不放进 effect/watch 监听链。
- **各框架按各自惯例写**：React 19 API、Vue SFC + `<script setup>`、Solid 信号、Svelte 5 runes、Angular standalone + signal。禁止把某个框架的写法逐行翻译成另一个框架；实现前先读 `docs/conventions/frameworks/<target>.md`。

## 仓库定位

- `pnpm workspace + Turbo + monorepo`；包管理器版本以根 `package.json` 的 `packageManager` 为准（当前 pnpm@12.21.0）。
- 唯一保留的管理端是 `apps/react-app`（React 19，端口 4001）；原 vue/solid/svelte/angular 管理端已删除，根 `dev:vue` 等脚本保留但无对应 app。
- 组件源码在 `packages/@fex-design/components/*`；根 `components/` 未被 git 跟踪、不属于 workspace，只是临时目录。根 `tsconfig.workspace.json` 指向已删除目录，不要当作现行结构依据。
- 目录、端口、脚本、文档管线等事实性信息见 [docs/conventions/docs-pipeline.md](docs/conventions/docs-pipeline.md)。

## 工作方式底线

- 修改前先看相关目录已有组件、工具、样式、配置和调用方式；排查先全局观察链路再缩小范围，修复要说清根因、证据、为什么能解决，禁止猜测式补丁。
- 先观察真实 DOM、事件、状态快照、computed style、日志或最小复现再改，不能因为"看起来可能"就打补丁，也不能用兼容性分支掩盖未确认的根因。
- 不要把另一个框架或 app 的约定直接搬到当前目标；行为一致，写法符合各自框架最佳实践。
- 保持改动聚焦，只改任务相关文件，不做顺手重构、不改无关格式、不清理用户已有改动。
- 默认不运行 `typecheck`、`lint`、`build`、`format`，除非明确要求；需要看运行效果时优先用已有本地服务，不主动启服务。
- 新增依赖优先用 workspace 已有包和平台标准能力。
