# Vue 规范

- 以 Vue 官方 SFC / Composition API 规范和 Element Plus、Reka UI 等成熟 Vue 组件库当前源码为依据；不得从 React `ComponentProps`、ReactNode、children 或 ref 模型反推 Vue Props、Slots 和 attrs。
- 优先 Composition API + `<script setup>`，逻辑拆成可复用 composable。

## 模板与职责

- UI 组件默认用 SFC + `<template>` 表达结构，尤其层级多、slot 多、状态分支多时。不要为和其他框架表面一致把 Vue UI 写成大段 `h()` / render function；只有动态组件工厂、极小无结构封装、需要完全程序化生成 vnode 的明确场景才用 `h()`，并写原因。
- 结构与交互逻辑分离：复杂交互放 composable、组件私有 helper 或 core adapter，SFC 负责模板、绑定和事件转发。不把大量状态机、DOM 订阅、跨组件通信和样式拼装混在同一 SFC。
- 模板避免调用昂贵函数；派生展示值用 `computed`。

## 响应式

- 派生数据用 `computed`，事件逻辑放事件回调，外部副作用才用 `watch`。
- 少用 `watch` / `watchEffect`，不用来串联分页、筛选、表单、弹窗等普通业务流程。
- 少用深度监听和大对象响应式；大型静态配置用普通常量、`shallowRef`、`markRaw` 或拆更小响应单元。
- 必须用 `watch` / `watchEffect` 时写简短注释说明监听哪个外部系统或框架边界、为什么不能用事件回调或 `computed`、清理逻辑在哪；监听多个来源要保证依赖清晰。

## API 表达

- props 和 emits 显式声明类型；双向绑定用清晰 `v-model` 命名，不隐式修改 props。
- 组件名用 `defineOptions({ name: 'Button' })` 声明无品牌前缀的稳定名；Primitive 和 UI 同名组件用相同裸名，层级由路径表达。
- 无 Slot Props 的默认或具名 Slot 直接在模板用 `<slot>` / `$slots`，不为模拟 React children 手写 `ButtonSlots`；只有作用域 Slot 需要约束传出参数才用 `defineSlots`，聚焦 Slot Props 而非返回 VNode 类型。
- 原生 attrs 和 style 用 `useAttrs`、`StyleValue`、`CSSProperties` 及模板数组等 Vue 原生方式透传合并，不把 `attrs.style` 强转为任意 Record，也不用 React 属性类型。
- 列表用稳定 `:key`，不用数组下标作为可变列表 key。
