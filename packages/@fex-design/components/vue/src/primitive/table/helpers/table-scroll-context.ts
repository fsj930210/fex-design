import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue'

export interface TableScrollToOptions {
  top?: number
  left?: number
  behavior?: ScrollBehavior
}

export interface TableScrollContextValue {
  /** 真正滚动的那一层元素（`ScrollbarViewport`），挂载后才有值。 */
  element: HTMLDivElement | null
  /** 命令式滚动到某个位置；视口还没挂载时是空操作。 */
  scrollTo: (options: TableScrollToOptions) => void
}

const tableScrollKey: InjectionKey<ComputedRef<TableScrollContextValue | null>> = Symbol(
  'TableScrollContext',
)

/**
 * `TableRoot` / `TableViewport` 把自己的滚动视口（真正滚动的那一层 div，不是外壳、也不是 `<table>`）
 * 发布给内部件。入参用 getter 读取模板 ref / 组件 expose，`computed` 会追踪其中的响应式来源，
 * 视口挂载后消费者自动拿到元素，不会遇到「首帧为空且不再重渲染」的时序问题。
 */
export function provideTableScrollContext(getViewport: () => HTMLDivElement | null) {
  const context = computed<TableScrollContextValue>(() => {
    const element = getViewport()
    return {
      element,
      scrollTo: (options: TableScrollToOptions) => {
        element?.scrollTo(options)
      },
    }
  })
  provide(tableScrollKey, context)
}

const emptyScrollContext = computed<TableScrollContextValue | null>(() => null)

/** 读取最近的 `TableRoot` / `TableViewport` 滚动视口；不在其中时为 `null`。 */
export function useTableScrollViewport(): ComputedRef<TableScrollContextValue | null> {
  return inject(tableScrollKey, emptyScrollContext)
}
