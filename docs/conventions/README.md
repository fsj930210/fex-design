# 仓库规范索引（唯一事实源）

本目录是仓库开发规范的**唯一事实源**。`AGENTS.md`、`.agents/skills/`、`.workbuddy/skills/` 只保留索引和硬门禁，不再复制规范正文。

改规范时只改这里；改完不需要同步到 skill 或 AGENTS.md。

## 使用方式

- 写/改组件、示例或 API：先读 [component-contract.md](./component-contract.md)，再按任务读对应主题文档。
- 只做某个框架：读 [frameworks/](./frameworks/) 下对应文件。通用规范始终优先，框架文件只写差异。
- 做评审或浏览器验收：读 [verification.md](./verification.md)。
- 任何 skill 都不得重述本目录已有规则，只能引用路径。

## 文档清单

| 文件 | 覆盖范围 |
| --- | --- |
| [component-contract.md](./component-contract.md) | 五框架行为一致、示例一致、UI/Primitive 边界、core 与框架适配分工（最高频） |
| [code-organization.md](./code-organization.md) | 文件放置、命名导出、品牌前缀门禁、分层、路由、文件大小、逻辑层 |
| [event-first.md](./event-first.md) | 事件优先、派生数据、副作用的边界 |
| [styling.md](./styling.md) | 样式模块、spacing token、圆角、RTL、动效、结构化样式 |
| [typescript-api.md](./typescript-api.md) | 类型安全、公开 API、package exports |
| [docs-pipeline.md](./docs-pipeline.md) | 组件文档、示例目录、manifest、API JSON、源码预览、端口与脚本 |
| [verification.md](./verification.md) | 开发阶段验证、浏览器与 DOM 测量、命令使用边界 |
| [frameworks/](./frameworks/) | React / Vue / Solid / Svelte / Angular 各自的差异化写法 |

## 冲突消解顺序

1. 本目录的规范文档。
2. 具体框架文档（`frameworks/`）——只在框架原生差异上覆盖通用规范，不得用"框架不同"解释业务分支差异。
3. 仓库中同类已有实现（作为写法参考，不作为规范来源）。

规范与现有代码冲突时，以规范为准并修正代码；若规范本身已过时，先更新本目录再执行。
