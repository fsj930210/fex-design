# 文档、示例与本地服务

## 组件文档

- `packages/@fex-design/*` 下新增或修改对外组件时，必须同步补充详细 Markdown 文档。
- **组件包源码文档双语**：`<component>.md` 是默认英文文档，`<component>.zh-CN.md` 是对应中文文档。两份必须覆盖相同的公开组件、Props/Inputs、slots/snippets/content projection、原生属性透传、ref/element 和示例能力；代码标识符、类型名、字面量、导入路径和框架语法原样保留，标题、表头、API 名称之外的描述文字完整使用对应语言，禁止中英文说明混写。
- `docs/content/components/*.mdx` 是中文站点正文（`title` / `description` 前置元数据 + "何时使用" + `<Demos />` + `## API`），不是组件源码文档的双语副本。API JSON 在 `docs/api/{primitive,ui}/<component>.json`。
- 文档内容只写公开 API：props、events、methods、暴露类型、CSS 变量、真实用法示例。不写设计理由、内部状态、适配细节、实现约束或推测性内容。
- Props 用 Markdown 表格，至少含参数名、类型、默认值、是否必填、说明。核心用法示例必须可复制粘贴直接运行，不写伪代码或省略关键导入。多框架组件分别给出对应导入路径和最小可运行用法。
- `docs/api` JSON 与 `docs/content` MDX 采用仓库现有 schema 与章节规范，不为单个组件另造表格结构、章节顺序或术语。修复实现后同步核对文档、示例和公开入口。

## 示例目录与场景顺序

- 示例写在 `packages/@fex-design/components/<framework>/src/<primitive|ui>/<component>/examples/<scene>.<ext>`；场景 id、顺序与文案遵循 `docs/example-conventions.md`：`basic` 必须第一，随后 `direction` → `css-variables` → `semantic-styles` → 独立逻辑示例收尾，说明文案用中文。
- 示例必须覆盖组件公开 props、每个 variant/size/effect、loading、icon、禁用态、受控/非受控等关键状态，不能只放一个最小用法。
- 组件实现、Markdown 文档、各框架 examples 必须作为同一批改动完成；各框架示例用本框架组件包的公开 exports 子路径（如 `@fex-design/react/ui/button`），不导入 `src/**`。
- 示例中的组件与组件专属公开逻辑统一通过 `@fex-design/<framework>/primitive/<component>` 或 `@fex-design/<framework>/ui/<component>` 具名导入，入口指向组件族 `index.ts/tsx`；不得通过部件文件、旧部件子路径或默认导出绕过入口。组件族内部实现可相对导入；示例私有 helper 和共享演示数据保持各自路径。
- Demo 页面用统一 `Card` 容器承载各段示例，不手写散落 section 容器。多个示例 Card 的直接父容器统一用 `grid gap-space-xl`，禁止用 `space-y-*` 制造 Demo Card 间距（`space-y-*` 在 Angular 自定义元素、`display: contents` 宿主和不同框架边界下表现不一致）。此规则适用于五框架所有新增或修改的组件示例页。
- 多框架 demo 可先用 React 确认公共场景，再同步其他四框架的原生等价实现；React 只作公共场景与行为参考，不作为实现模板。

## 管线与注册

- 同步共享 manifest（`docs/shared/src/<component>-manifest.ts`）与 `docs/api`、`docs/content` 对应文件。
- Preview Runtime 用 `import.meta.glob` 直接加载组件包中的示例；官网源码展示由 `docs/site/scripts/example-source.mjs` 读取同一份示例文件（展开转发模块、本地 helper 与 `@fex-design/docs-shared/*` 引用）。展示的就是实际运行代码，不得为展示效果替换导入路径。
- `docs/site/scripts/generate-component-registry.mjs` 在 dev/typecheck 前运行，读取 api/content/manifest 并校验五框架契约（如某框架暴露 `class` 就必须同时暴露 `style`），契约不满足直接报错。
- 示例修复必须同步实际源码、共享 manifest、源码预览映射和 Preview 注册；生成结果与实际示例对应，禁止依赖旧生成源码声称一致。
- 修改示例必须同时核对：示例源码、共享 manifest、API JSON、MDX 正文与五框架同场景对齐。只改一个框架或只改生成物都会造成不一致。`docs/README.md` 中"示例写在 preview/<framework>/src/examples"的说法已过时，以本节与代码为准。

## 文档顺序

官网文档章节固定顺序：1. 基础用法；2. 各功能与交互场景（功能顺序）；3. LTR/RTL 对比；4. CSS 变量；5. 结构化样式。每项用真实可运行示例，不加占位标题、假控件或没有实现支撑的片段。

## 本地端口与脚本

- 本地预览与浏览器验证必须优先用固定端口，各 dev script 已用 `--strictPort` 固定，不要猜 Vite/框架默认端口。
- 官网 `http://127.0.0.1:4100`；静态产物预览 `4173`。
- Preview Runtime：Angular 4110、React 4111、Solid 4112、Svelte 4113、Vue 4114。可用查询参数定位场景，如 `http://127.0.0.1:4111/?layer=ui&component=button&demo=basic`，官网通过 iframe + postMessage 驱动。
- react-app `http://127.0.0.1:4001`（历史组件页按路由拼接，如 `/button`）；mock 服务 `4310`。原 4000/4002/4003/4004 的管理端已删除，不要再访问。
- 包管理器版本以根 `package.json` 的 `packageManager` 为准（当前 pnpm@12.21.0）。根 `dev:vue` 等脚本仍保留但没有对应 app。
- 根 `components/` 未被 git 跟踪、不属于 workspace，只是临时目录；组件源码以 `packages/@fex-design/components/*` 为准。根 `tsconfig.workspace.json` 仍指向重构前已删除的 app/package，不要当作现行结构依据。
- 生成物不要手改：`docs/preview/*/src/examples.generated-*.ts`、组件注册等由脚本生成。
- 新增依赖优先用 workspace 已有包和平台标准能力；确需新增说明原因并放到正确 package 的依赖字段。
