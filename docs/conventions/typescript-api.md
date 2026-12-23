# TypeScript 与公开 API

## 类型

- 类型服务可读性和约束力，避免为炫技写难以维护的复杂泛型。所有代码保证类型安全，能写明确类型的地方就写明确类型。
- 少用甚至不用 `any`。接收未知外部数据用 `unknown`，通过类型守卫、schema 校验或 adapter 转成业务类型。
- 少用 `as`。优先通过返回类型、泛型约束、类型守卫、判空收窄、判别联合、`satisfies` 让 TS 自然推导。
- 不用 `as unknown as Xxx` / `as any` 绕过类型系统，极少数框架或三方库类型缺陷场景除外，且必须写注释说明原因、边界和移除条件。
- 对象字面量满足配置或映射类型时用 `satisfies`，不抹平真实字段类型。
- 公共 API、组件 props、事件参数、服务返回值、mock 数据和工具函数返回值必须有清晰类型。类型放组件附近；多处共享的领域类型放 app 的 `src/types` 或合适 package。
- core 中的逻辑、算法、状态机、数据结构转换、边界处理写必要注释，说明设计原因、输入输出约束和关键分支。

## 公开 API 与 exports

- 公共包的 API 边界以 `package.json` 的 `exports` 为准，按能力设显式文件级子路径，如 `@fex-design/react/hooks/use-core-store`、`@fex-design/utils/tree`。
- 避免把所有内容塞进 `src/index.ts` 或 `src/**/index.ts` 大桶文件；`index.ts` 只保留稳定、体积极小、确实属于包根入口的 API。
- 业务代码只能导入 package 暴露的 exports 子路径，不导入 `src/**`、`dist/**` 或组件包内部私有文件。
- 工具函数保持纯净、可测试、无 UI 框架依赖；涉及 DOM、浏览器 API 或框架生命周期的逻辑不放通用 utils。

## mock 与数据流

- mock 能力放 `packages/mock` 或对应 app 的 `src/mock`，不把假数据硬编码在组件深处。
- 服务请求放 app 的 `src/service`，页面和组件通过清晰函数调用取数，不散落 fetch 细节。
- 数据转换放 service 层或 adapter，组件只消费适合渲染的数据结构。
