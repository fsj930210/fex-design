# Svelte 规范

- 以 Svelte 5 官方能力和 Bits UI、Ark UI Svelte 等成熟组件库当前源码为依据；不得把 React children、render prop、ReactNode、HTML Props 或 ref 类型机械改名后搬入 Svelte。
- 利用编译期响应能力，状态声明简单直接，避免把简单交互写成复杂 store。
- 派生值用框架推荐派生机制；副作用只用于外部系统同步，不替代普通赋值或事件回调。
- store 只用于跨组件共享或复杂领域状态，局部 UI 状态放组件本地。
- 事件处理函数完成用户动作对应逻辑，不绕到全局订阅再处理；少用订阅或 reactive effect 串联普通业务流程。
- 列表用稳定 keyed each，避免可变列表复用错误 DOM。
- 组件 props、事件和 slot 保持明确，避免一个组件同时承担页面、数据请求、布局、复杂交互四种职责。

## Svelte 5 API 表达

- Props 用 `svelte/elements` 原生 HTML Attributes、`Snippet`、`$props()`、`$bindable()`、`{@render ...}` 等原生表达；不引入 React children / ReactNode 模型。组件文件和公开导出保持 `Button` 等裸名，组合时才局部 alias。

## 类名与轻量派生

模板属性表达式天然处于细粒度响应式作用域。简单类名合并（如 `cn(...)`）或仅单处使用的轻量派生属性，直接在模板内联写，例如 `class={cn(baseClassName, className)}`；不在 `<script>` 额外声明无复用价值的 `$derived` 中间变量，以减少冗余响应式信号节点和模板间接层。只有当派生值在模板多处复用、计算昂贵或需参与 `<script>` 其他逻辑时，才提取为 `$derived`。
