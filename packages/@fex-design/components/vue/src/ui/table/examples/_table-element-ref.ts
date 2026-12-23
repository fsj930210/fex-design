import type { ComponentPublicInstance } from 'vue'

/** 组件 ref 得到的是组件实例，取 $el；原生元素直接用。 */
export function toElement(instance: unknown): HTMLElement | null {
  if (instance instanceof HTMLElement) return instance
  const element = (instance as ComponentPublicInstance | null)?.$el
  return element instanceof HTMLElement ? element : null
}

type RegisterFn = (element: HTMLElement) => void | (() => void)

/**
 * 给绑定到组件（TableRow / TableHead / TableCell）上的 ref 用的稳定缓存：
 * Sortable 的 register 接受 DOM 元素，组件 ref 先经 toElement 取出根元素；
 * register 返回的清理函数在 ref 变为 null 或元素替换时调用（对齐 React 19 ref cleanup）。
 */
export function createElementRefFactory() {
  const cache = new Map<string, (instance: unknown) => void>()
  return function elementRef(key: string, register: RegisterFn) {
    const cached = cache.get(key)
    if (cached) return cached
    let cleanup: (() => void) | undefined
    const ref = (instance: unknown) => {
      cleanup?.()
      cleanup = undefined
      const element = toElement(instance)
      if (!element) return
      const result = register(element)
      if (typeof result === 'function') cleanup = result
    }
    cache.set(key, ref)
    return ref
  }
}
