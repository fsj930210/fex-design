# Solid 规范

- 以 Solid 官方响应模型和 Kobalte、Ark UI Solid 等成熟组件库当前源码为依据；不得套用 React 的重渲染、ReactNode、ComponentProps、ref 或 Context 类型设计。
- 以细粒度响应为核心，优先 signal、memo、resource 等原生响应能力，不套 React 重渲染思路。
- 派生数据用 `createMemo`，外部副作用用 `createEffect`；不用 effect 做普通数据转换。
- 事件回调处理业务动作，避免通过 effect 监听 signal 再补做业务逻辑；少用 `createEffect` 串联业务状态变化。

## Props 与渲染

- props 解构要谨慎，避免破坏响应性；需要拆分时用框架推荐工具或保持访问器形式。
- Props 用 `JSX.*Attributes`、`ParentProps`、accessor 和交叉类型等 Solid 原生表达；不照搬 React 的 `ComponentProps`、`ReactNode`、ref 类型或空 `interface extends` 模板。
- 组件定义和公开导出保持 `Button` 等裸名，组合时才局部 alias。
- 列表用 `<For>`，条件渲染用 `<Show>` / `<Switch>`，避免手写低效数组映射造成响应边界不清。
- 大型状态按业务边界拆 store，避免一个 store 变化牵动无关 UI。
