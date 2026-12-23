# 事件优先

所有框架共同遵守；框架特有写法见 `frameworks/`。

## 规则

- 用户点击、分页变化、筛选变化、表单提交、弹窗开关、选择项变化等，都在对应**事件回调中直接处理**。
- 不要先修改 state/signal/ref/store，再用 `useEffect`、`watch`、`createEffect`、Svelte reactive effect、Angular `effect` 监听变化补业务逻辑。这样链路分散、难以追踪定位。
- 派生数据用框架派生能力：React 渲染期计算或必要时 `useMemo`；Vue `computed`；Solid `createMemo`；Svelte 派生机制；Angular `computed`。
- 副作用只用于同步外部系统：订阅、DOM 命令式 API、浏览器 API、WebSocket、第三方库实例、日志上报等。普通业务流转不放进副作用监听。
- 确实必须监听状态变化时，写清楚原因、监听来源、触发条件、清理逻辑，并优先用仓库已有的公共 hook/composable/primitive/helper。

## 跨框架映射

| 目的 | 做法 |
| --- | --- |
| 用户动作 | 事件回调 / `@click` / `on:click` / `(click)` |
| 派生值 | 派生 API（`computed` / `createMemo` 等） |
| 外部同步 | effect / watch / createEffect（需说明原因） |
