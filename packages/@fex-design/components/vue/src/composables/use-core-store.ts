import { onScopeDispose, shallowRef, watchEffect, type ShallowRef } from 'vue'

export interface CoreStore<TSnapshot> {
  getSnapshot: () => TSnapshot
  subscribe: (listener: () => void) => () => void
}

export function useCoreStore<TSnapshot>(store: CoreStore<TSnapshot>): ShallowRef<TSnapshot> {
  // core snapshot 是不可变对象，Vue 只需要追踪 snapshot 引用变化。
  // 这里使用 shallowRef，避免 Vue 深度代理 core 内部对象；adapter 必须通过 snapshot.value.xxx 读取，
  // 不能提前解构，否则模板可能拿不到后续订阅更新。
  const snapshot = shallowRef(store.getSnapshot()) as ShallowRef<TSnapshot>
  // getSnapshot 会读取响应式配置（如受控 value）；配置变化不经过 store 通知，
  // 必须在响应式作用域里重拉，否则外部更新受控 props 后快照停留旧值。
  watchEffect(() => {
    snapshot.value = store.getSnapshot()
  })
  const unsubscribe = store.subscribe(() => {
    snapshot.value = store.getSnapshot()
  })
  onScopeDispose(unsubscribe)
  return snapshot
}
