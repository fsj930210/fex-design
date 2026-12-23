# React 规范

- React 19；优先 React 19 推荐 API 和新 hook。
- API 用具名导入，例如 `import { use, useActionState, useDeferredValue, useEffectEvent, useOptimistic, useState, useTransition } from 'react'`，避免大量 `React.useState`。
- 写逻辑前先查 `packages/@fex-design/components/react/src/hooks` 是否已有 hook，有则复用。
- 不新增 `forwardRef`；ref 可作为 prop 传递时按新模式设计 API。
- Context 用 React 19 写法：渲染时 `<SomeContext value={value}>`，读取时 `use(SomeContext)`。

## 优先使用的新 hook

- `useEffectEvent`：effect 内需读最新 props/state 但不该进依赖数组的事件逻辑。
- `useActionState`：表单提交、异步 action、提交状态和错误状态。
- `useOptimistic`：明确的乐观更新，不混临时 UI 状态和服务端真实状态。
- `useTransition`：非紧急更新，如筛选大列表、切换复杂视图。
- `useDeferredValue`：输入驱动昂贵渲染时延迟下游，不用防抖 state 代替所有场景。
- `use`：读取 Context 或 React 19 模式异步资源。

## 复用现有 hook

少用 `useCallback`、`useMemo`、`useEffect`，只在昂贵计算、订阅外部系统、同步非 React 状态时明确使用。

- 稳定函数引用优先 `use-memoized-fn.ts` 的 `useMemoizedFn`，只有不满足语义时才用 `useCallback` 并说明原因。
- 读最新值避免闭包过期：用 `use-latest.ts`、`use-as-ref.ts` 或 `useEffectEvent`，不手写 `useRef + useEffect`。
- mount/unmount 用 `use-mount.ts`、`use-unmount.ts`；依赖更新执行用 `use-update-effect.ts`、`use-update-layout-effect.ts` 或 `create-update-effect.ts`，不手写 `isFirstRender`。
- 生命周期逻辑必须用已有 hook（`useMount`、`useUnmount`、`useUpdateEffect`、`useUpdateLayoutEffect`、`useIsomorphicLayoutEffect`、`useAsyncEffect`），不手写 `useEffect` 模拟生命周期。
- 受控/非受控并存用 `use-controllable-state.ts`；异步 effect 用 `use-async-effect.ts`；SSR/CSR layout 差异用 `use-isomorphic-layout-effect.ts`。
- 事件发布订阅用 `use-event-emitter.ts`；复制文本用 `use-copy-to-clipboard.ts`；强制刷新用 `use-update.ts`；懒初始化稳定对象用 `use-lazy-ref.ts`。
- 必须用 `useCallback` / `useMemo` / 原生 `useEffect` 时，在附近写简短注释说明为什么需要、依赖来自哪里、什么变化会触发。

## 渲染

- 列表用稳定 key，不用数组下标作为可变列表 key。
- 避免在 render 创建导致子组件大面积重渲染的临时对象、数组和内联组件定义；确实需要稳定引用时再用合适 hook 并说明原因。
