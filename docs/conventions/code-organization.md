# 代码组织与命名

## 放置位置

- 应用内通用 UI 放对应 app 的 `src/components`；跨应用、跨框架或可沉淀的能力放 `packages/*`。
- 页面放 `src/pages`，服务请求放 `src/service`，mock 数据放 `src/mock`，布局放 `src/layouts`。
- react-app 的 `src/pages` 只保留历史页面并逐步迁出；组件官方 Demo 主体在组件包的 `examples/` 目录，不要给新组件再建 app 示例页。
- 单个代码文件不超过 300 行（空行与纯注释不计）。超过时按职责拆分；示例按场景拆 demo 组件，容器文件只负责结构组合。
- 应用路由独立放在 `src/routes/**` 并按模块划分子目录；入口只挂载 Router/Routes。react-app 必须用 `src/routes/lazy.tsx` 的统一 lazy helper，只有极小基础首页可同步导入。新增页面必须同步注册路由。
- app 首页导航、组件路由表、文档目录索引按组件英文名**字母顺序**排列，新增时插入正确位置，禁止追加末尾。

## 命名与公开导出（硬门禁）

- 采用源码交付，组件定义名和公开导出名禁止品牌前缀或层级装饰。统一用 `Button`、`ButtonGroup`、`Dialog` 等裸名称，不用 `FexButton`、`ElButton`、`ButtonPrimitive`、`PrimitiveButton`。
- **品牌前缀零容忍**：新增或修改的组件、指令、图标、示例组件、测试宿主、文档代码和生成源码中，禁止公开 `FexXxx`、`fex-xxx`、`fexXxx`；Icon、内部示例 selector、演示模板同样适用。包名 `@fex-design/*` 不算组件公开名。唯一允许的是实现文件内不对外暴露的局部 import alias，如 `Button as PrimitiveButton`。完成任务前扫描本次改动文件，仍有品牌前缀就不得声明完成。
- 组件公开入口统一具名导出，禁止 `export default` 或把内部默认导出透出为公开默认导出。Vue SFC / Svelte 组件文件因模块格式产生的内部默认导出，只能在同目录公开入口转成 `export { default as Button } from './button.vue'` / `.svelte`，不得泄漏成包的默认 API。
- 组件级 `index.ts` 用严格显式具名导出（如 `export { TooltipRoot, type TooltipRootProps } from './tooltip-root'`），严禁 `export * from ...`，防止私有 context、未校验 helper 或类型黑盒泄露。严禁在 `src/` 根部或跨组件层级建立聚合所有组件的大桶文件。
- 文件命名清晰稳定，组件名表达业务含义，避免用 `Base`、`Common`、`Manager` 这类过宽泛名字。

## 分层

- 每个 UI 库显式分层：`primitive` 承载底层结构、基础行为和最小样式协议；`ui` 承载面向业务的推荐封装和默认组合；复杂高复用的工作流型组件可额外有 `pro`（数据表、复杂表单、远程选择器等）。
- 当前不把同一框架内的 `primitive`、`ui`、`hooks`、`icon`、`pro` 拆成多个 package，按框架一个 package 管理，由该 package 的 `exports` 统一约束。
- 用户未明确指定层级时默认只实现 `primitive`，禁止擅自推断新增 `ui` / `pro`；demo 和文档只覆盖实际实现并公开的层级。
- UI 家族可从本家族 UI 入口重新导出高频但所有权属于 Primitive 的组合部件（如 `ui/button` 转出 `ButtonGroup`）；这只是公开入口门面，不得复制实现或伪造 UI 包装。只服务自定义底层结构、已被 UI 完整封装的原子部件（如 `ButtonIcon`）仍只从 Primitive 入口导出。
- **依赖方向分两层**：实现层 UI → Primitive 是正确写法（UI 通过组合 Primitive 部件实现），Primitive 实现文件禁止 import UI 组件；示例层 UI 示例只 import UI 公开入口，不直接 import Primitive 组件（type-only 类型导入除外）。UI 不得自造 DOM、不得是 Primitive 的简单 re-export，完整判定标准见 [component-contract.md](./component-contract.md) 的「UI 层的实现边界」。
- 跨框架 primitive 中需要把行为挂到调用方元素的能力（Trigger、Close、Item、Anchor 等），统一用 render prop / slot props / template context 传出 `props`、`ref` 或等价绑定、`state`；禁止把 `asChild` 作为公共 API，也不用 clone child、隐式增强子节点或要求用户组件转发 ref 作为基础范式。
- 高层组件组合低层组件时，只允许在当前实现文件内用局部 alias（如 `Button as PrimitiveButton`），不得成为定义名、导出名、DevTools 名称或稳定 API。

## 逻辑层

- 区分容器组件（组装、布局、转发 props、协调兄弟组件）和逻辑组件（具体交互和 UI）。复杂逻辑拆成 `use-xxx` hook、组合式函数、store 片段或纯函数，再由 UI 组件消费。同样适用于 Vue / Solid / Svelte / Angular。
- Popover、Dialog、Menu、Select、Tree、Table 等复杂组件必须提供可单独消费的逻辑层；默认 UI 只是这些逻辑能力的一个消费方，用户不喜欢默认 UI 时应能基于逻辑层快速实现自己的 DOM 和样式。
- 组件私有 context hook（如 `usePopoverContext`）不等于可复用逻辑层，只能服务内置子组件。
- 框架特有通用能力必须放对应框架组件包的公共目录并通过 exports 暴露；只服务某组件族的 context、provider、slot props adapter、dismiss registry 等私有能力放组件目录内。
- 只有能脱离具体组件、被多个不同组件或业务复用的能力才能进框架级 `hooks` / `composables` / `primitives` / `stores`；不要因为名字是 `useXxx` 就放全局目录。
- 状态尽量靠近使用处；不保留重复状态，能由 props、路由参数、服务数据、表单值推导的优先推导。复杂数据转换放 service / adapter / 纯工具函数。

## 组件分包与 exports

- 不在同一框架组件包内把分层目录拆成独立 package。
- 框架组件包的 `package.json` exports 按类别分组：组件入口先集中列 `./primitive/*`，再 `./ui/*`、`./pro/*`、`./icon/*`；非组件逻辑入口在其后按类别列 `./hooks/*` / `./composables/*` / `./primitives/*` / `./stores/*` / `./actions/*`。不要按单个组件交错排列，也不要提供无层级的 `./button` 根级快捷路径。
- 新增框架公共能力后必须暴露为按类别分组的显式文件级子路径（当前所有包都用显式条目，不引入通配符 pattern）。不用桶文件聚合，业务侧不用深层私有路径。
- 每个框架组件包都要沉淀本框架通用能力，不允许只有 React 有 hooks、其余框架各组件重复写同类逻辑。两个以上组件需要的能力（class 合并、受控/非受控、订阅 core store、合并 ref/element、读最新值、挂载卸载清理、portal/container 解析、外部点击关闭、键盘关闭等）必须抽到公共目录并暴露。

## 重构原则

现有实现与当前契约、分层或架构差异较大时，直接按当前设计完整重构并删除旧实现；禁止为兼容保留过时实现、别名、旧分支、重复状态或重复业务逻辑。
