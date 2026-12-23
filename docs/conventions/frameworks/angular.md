# Angular 规范

- 以 Angular 当前官方能力和 Angular Material / CDK 等成熟组件库当前源码为依据；不为对齐 React 人造 Props 汇总接口、children、ref、Context 或 hook 对应物。
- Signal-first：优先 `signal`、`computed`、`effect`、signal inputs/outputs、resource 等现代能力。
- `signal` 管本地可变状态，`computed` 管派生数据，`effect` 只用于外部系统同步；不用 effect 监听 signal 补普通业务逻辑，也不用来串联分页、筛选、表单等业务流程。
- 组件优先 standalone、强类型表单、清晰依赖注入边界，按 `OnPush` 和细粒度响应设计。
- 模板表达式保持轻量，不调用昂贵函数；复杂展示值放 signal、computed、pipe 或组件字段。
- 列表用 `trackBy` 或新控制流的 `track`，不靠对象引用猜列表身份。

## imports 与 NG8113

standalone 示例的 `@Component({ imports: [...] })` 只登记模板中**直接使用**的组件、指令和管道。通过 `[component]`、动态 `content` 或 TypeScript 字段传给 FormControl 的组件类，只保留 TypeScript import 和字段引用，不放进 `imports` 数组，否则编译器产生 NG8113 "is not used within the template" 警告。新增动态表单控件后先按模板实际标签清理 `imports`，再检查编译输出。

## API 表达与 selector

- 用 signal inputs/outputs、原生元素属性和 content projection 表达公开能力，不额外创建 `ButtonInputs` 这类汇总接口；共享枚举可直接用于各 `input<T>()`。类名和公开导出保持 `Button` 等裸名，层级由目录和导入路径表达。
- 顶层或核心元素的用户扩展 class 必须通过原生 `class="..."` 传入并自动合并，不设计 `customClass` / `hostClass` / `xxxClass` 替代属性。多个组件需要读取并合并宿主初始 class 时，沉淀为 Angular 公共 signal/helper/directive，不重复写 `ElementRef + getAttribute('class') + cn(...)`。
- 源码交付组件 selector 禁止品牌前缀和层级装饰。基于原生元素用明确元素约束和裸属性名，如 `button[button]`、`div[buttonGroup]`，调用 `<button button>`、`<div buttonGroup>`；不用 `fexButton`、`fexButtonPrimitive`、`fex-button-group`，也不用看不出宿主元素类型的自定义元素包一层原生 DOM。Primitive 与 UI 用相同裸 selector 时由各自导入路径和独立 template scope 隔离，不在同一 scope 同时导入两个同 selector Component。
- 图标和示例遵循同一 selector 规则，用 `plus-icon`、`separator-basic-example` 等无品牌名，不用 `fex-plus-icon`、`fex-separator-basic-example`。改名时同步改组件模板、五框架示例、文档源码预览和生成注册，禁止只改一处。

## 图标与 SVG

通用系统图标统一从 `@fex-design/angular/icons/*` 导入对应图标组件（如 `XIcon`、`CheckIcon`），模板用 `<x-icon>`、`<check-icon>` 等规范标签，严禁在组件或示例模板硬编码复制通用 SVG 路径。图标组件内部由构建脚本生成自适应容器（`createHostClassName("inline-flex items-center justify-center shrink-0 size-6")` 管理宿主类名，内层 SVG 用 `width="100%" height="100%" class="size-full"`），支持宿主直接传 `class`（如 `size-4`、`text-muted`）做合并与等比缩放，不得用 `display: contents` 破坏盒模型导致外部样式穿透失效。非通用图标的特定结构（Progress 进度环、Empty 插画、Tour 遮罩）可保留原生 `<svg>`。

## 模板文件

inline template 只允许极短的单节点投影或空模板，如 `<ng-content />`、`''`。只要模板含多个并列元素、结构分支、较多绑定、插值、重复 SVG 或需换行排版，必须用独立 `.html` 文件，不把长模板字符串塞在 `.ts` metadata 里。同一段模板代码出现两次就提取为组件、模板片段或共享 icon；SVG 同理。

## RxJS

RxJS 可用于事件流、复杂异步流、取消/合并/节流、WebSocket、路由或第三方库 Observable 边界，但不再作为普通组件状态默认方案。与 Signal 互通优先用 `@angular/core/rxjs-interop`（`toSignal`、`toObservable`、`rxResource`），不反复手写订阅同步状态。订阅要有清晰生命周期，优先 `async` pipe、`takeUntilDestroyed`、`toSignal` 自动清理。
