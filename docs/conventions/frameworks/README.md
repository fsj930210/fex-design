# 框架差异规范

通用规则在 [`../component-contract.md`](../component-contract.md)、[`../code-organization.md`](../code-organization.md)、[`../event-first.md`](../event-first.md)、[`../styling.md`](../styling.md)。本目录只写该框架的差异化写法，不重复通用规则。

- React 只是跨框架公共语义、行为、视觉和 Demo 场景的参考。禁止把 React 的 Props、children、ref、Context、hook、组件组织或类型组合方式直接翻译到其他框架。
- 实现或重构非 React 组件前，必须检查该框架当前官方推荐能力和成熟组件库真实源码，再按框架惯例设计：Vue 参考 Element Plus / Reka UI，Solid 参考 Kobalte / Ark UI，Svelte 参考 Bits UI / Ark UI，Angular 参考 Material / CDK。参考用于确认表达和工程惯例，不得不加判断地复制第三方 API、品牌约定或历史兼容代码。
- 不要把另一个框架或另一个 app 的约定直接搬到当前目标；行为一致，写法符合各自框架最佳实践。

| 框架 | 文档 |
| --- | --- |
| React | [react.md](./react.md) |
| Vue | [vue.md](./vue.md) |
| Solid | [solid.md](./solid.md) |
| Svelte | [svelte.md](./svelte.md) |
| Angular | [angular.md](./angular.md) |
