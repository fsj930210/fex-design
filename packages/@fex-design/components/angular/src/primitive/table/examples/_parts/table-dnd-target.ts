/**
 * 把表格表头 / 单元格 / 行 / 容器接到 Sortable 内核上的小指令。
 *
 * React 侧通过 `sortable.getItemProps(id)` 把 ref、data 属性、onPointerDown、style 一次性摊到
 * 任意元素上；Angular 没有 props 展开，这里用指令承担「注册 + 指针会话」，
 * 样式由调用方通过 `tableItemStyle` / `tableMotionStyle` 读出来与自身样式合并。
 */
import { Directive, ElementRef, inject, input, type OnChanges, type OnDestroy } from '@angular/core'
import type { SortableContextValue } from '@fex-design/angular/primitive/sortable'
import type { NativeStyle } from '@fex-design/angular/signals/merge-style'

export interface TableDndTarget {
  binding: SortableContextValue
  id: string
  containerId?: string | undefined
  /** item：注册拖拽项并响应指针；motion：仅作为 FLIP 位移目标；container：注册为容器。 */
  kind: 'item' | 'motion' | 'container'
}

/** 与 React `sortable.getItemStyle(id)` 对齐：被拖项走占位样式，其余项走 FLIP 位移动画。 */
export function tableItemStyle(binding: SortableContextValue, id: string): NativeStyle {
  return binding.getItemStyle(id) as NativeStyle
}

/**
 * 与 React `sortable.getMotionStyle(id)` 对齐：被拖项的附属元素（表体单元格 / 整行）留在原位，
 * 只弱化透明度、不参与尺寸与位移动画。
 */
export function tableMotionStyle(binding: SortableContextValue, id: string): NativeStyle {
  const style = binding.getItemStyle(id) as Record<string, string | number | undefined>
  if (!binding.getItemState(id).dragging) return style as NativeStyle
  return { opacity: style['opacity'], transition: style['transition'] }
}

@Directive({
  selector: '[tableDndTarget]',
  standalone: true,
  host: {
    // 不要用 host 绑定清空 data-sortable-id / data-sortable-container-id：
    // 示例通过 TableRenderAttrs 的同名属性和 TableSortableHost 扫描注册，
    // host 绑定在 target 缺省时写 null 会把模板刚绑好的属性覆盖掉。
    '(pointerdown)': 'onPointerDown($event)',
  },
})
export class TableDndTargetDirective implements OnChanges, OnDestroy {
  readonly target = input<TableDndTarget | undefined>(undefined, { alias: 'tableDndTarget' })
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private cleanup: (() => void) | undefined
  private attachedKey: string | undefined

  protected resolvedContainerId(): string | undefined {
    const target = this.target()
    if (!target) return undefined
    return target.containerId ?? target.binding.containerId()
  }

  ngOnChanges(): void {
    const target = this.target()
    const key = target ? `${target.kind}:${target.id}:${this.resolvedContainerId() ?? ''}` : undefined
    if (key === this.attachedKey) return
    this.detach()
    this.attachedKey = key
    if (!target) return
    const containerId = this.resolvedContainerId() ?? ''
    if (target.kind === 'item') {
      this.cleanup = target.binding.registerItem(target.id, containerId, this.element)
    } else if (target.kind === 'motion') {
      this.cleanup = target.binding.registerMotionTarget(target.id, this.element)
    } else {
      this.cleanup = target.binding.registerContainer(target.id, this.element)
    }
  }

  ngOnDestroy(): void {
    this.detach()
  }

  protected onPointerDown(event: PointerEvent): void {
    const target = this.target()
    if (!target || target.kind !== 'item') return
    target.binding.startDrag(event, target.id, this.resolvedContainerId())
  }

  private detach(): void {
    this.cleanup?.()
    this.cleanup = undefined
    this.attachedKey = undefined
  }
}
