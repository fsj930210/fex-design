/**
 * 把 UI Table 内部渲染出的表头 / 行 / 单元格接到 Sortable 内核。
 *
 * React 侧通过 `sortable.getItemProps(id)` 把 ref、data 属性、onPointerDown、style 一次性摊到
 * 任意元素上；Angular 没有 props 展开，这里用宿主指令在每次渲染后扫描属性并完成注册：
 * - `data-sortable-id` + `data-sortable-container-id` → `registerItem`
 * - `data-sortable-motion-id` → `registerMotionTarget`
 * - 宿主自身 → `registerContainer`（`sortableContainerId` 省略时用 binding 的默认容器）
 * 指针会话由模板属性的 `onPointerDown` 触发 `startDrag`。
 */
import {
  afterEveryRender,
  Directive,
  ElementRef,
  inject,
  input,
  type OnDestroy,
} from '@angular/core'
import type { SortableContextValue } from '@fex-design/angular/primitive/table'

type StyleMap = Record<string, string | number | undefined>

interface RegisteredElement {
  key: string
  cleanup: () => void
}

function noop(): void {}

/**
 * 与 React `sortable.getMotionStyle(id)` 对齐：被拖项的附属元素（表体单元格 / 整行）留在原位，
 * 只弱化透明度、不参与尺寸与位移动画。绑定层未暴露 `getMotionStyle`，由 item 状态与占位样式推导。
 */
export function sortableMotionStyle(binding: SortableContextValue, id: string): StyleMap {
  const style = binding.getItemStyle(id)
  if (!binding.getItemState(id).dragging) return style
  return { opacity: style['opacity'], transition: style['transition'] }
}

@Directive({
  selector: '[tableSortableHost]',
  standalone: true,
  host: {
    '[attr.data-sortable-container]': 'containerId() ?? null',
  },
})
export class TableSortableHost implements OnDestroy {
  readonly binding = input.required<SortableContextValue>({ alias: 'tableSortableHost' })
  /** 显式容器 id（跨表拖拽）；省略时用 binding 的默认容器（单容器拖拽，不写 data-sortable-container）。 */
  readonly containerId = input<string | undefined>(undefined, { alias: 'sortableContainerId' })

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly registered = new Map<HTMLElement, RegisteredElement>()
  private container: { id: string; cleanup: () => void } | undefined

  constructor() {
    afterEveryRender(() => this.sync())
  }

  ngOnDestroy(): void {
    this.container?.cleanup()
    this.container = undefined
    for (const entry of this.registered.values()) entry.cleanup()
    this.registered.clear()
  }

  private sync(): void {
    const binding = this.binding()
    const defaultContainer = this.containerId() ?? binding.containerId()
    this.syncContainer(binding, defaultContainer)

    const wanted = new Map<HTMLElement, { key: string; register: () => () => void }>()
    const items = this.host.querySelectorAll<HTMLElement>('[data-sortable-id]')
    for (const element of Array.from(items)) {
      const id = element.getAttribute('data-sortable-id')
      if (!id) continue
      const container = element.getAttribute('data-sortable-container-id') ?? defaultContainer
      wanted.set(element, {
        key: `item:${container}:${id}`,
        register: () => binding.registerItem(id, container, element),
      })
    }
    const motionTargets = this.host.querySelectorAll<HTMLElement>('[data-sortable-motion-id]')
    for (const element of Array.from(motionTargets)) {
      const id = element.getAttribute('data-sortable-motion-id')
      if (!id) continue
      wanted.set(element, {
        key: `motion:${id}`,
        register: () => binding.registerMotionTarget(id, element) ?? noop,
      })
    }

    for (const [element, entry] of Array.from(this.registered)) {
      const next = wanted.get(element)
      if (next && next.key === entry.key) continue
      entry.cleanup()
      this.registered.delete(element)
    }
    for (const [element, entry] of Array.from(wanted)) {
      if (this.registered.has(element)) continue
      this.registered.set(element, { key: entry.key, cleanup: entry.register() })
    }
  }

  private syncContainer(binding: SortableContextValue, containerId: string): void {
    if (this.container?.id === containerId) return
    this.container?.cleanup()
    this.container = { id: containerId, cleanup: binding.registerContainer(containerId, this.host) }
  }
}
