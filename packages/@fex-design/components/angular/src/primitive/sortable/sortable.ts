import { sortableClassName } from '@fex-design/components-styles/sortable'
import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  type SortableControllerOptions,
} from '@fex-design/core/sortable/create-sortable-controller'
import type {
  SortableActivation,
  SortableAxis,
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
  SortableDropContext,
  SortableDropEvent,
  SortableId,
  SortableItems,
  SortableMotionOptions,
} from '@fex-design/core/sortable/types'
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  inject,
  input,
  output,
  type OnDestroy,
  type OnInit,
} from '@angular/core'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import {
  useSortable,
  SORTABLE_CONTEXT,
  type SortableContextValue,
  type SortableItemState,
} from './sortable-context'

/**
 * 排序根：`<div sortable [items]="items">`。
 * 所有子指令通过 SORTABLE_CONTEXT 共享同一个 controller。
 */
@Component({
  selector: 'div[sortable]',
  standalone: true,
  exportAs: 'sortable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: SORTABLE_CONTEXT, useExisting: forwardRef(() => SortableRoot) }],
  host: {
    '[class]': 'hostClassName()',
    '[attr.data-slot]': "'sortable'",
    '[attr.data-sortable-container]': 'containerId()',
    '[attr.data-sortable-activation]':
      "activation() && !activation()!.includes('item') ? 'handle' : 'item'",
  },
  template: '<ng-content />',
})
export class SortableRoot<TItems extends SortableItems = SortableItems>
  implements SortableContextValue<TItems>, OnInit, OnDestroy
{
  readonly class = input<string>()
  readonly items = input.required<TItems>()
  readonly containerId = input(DEFAULT_SORTABLE_CONTAINER_ID)
  readonly axis = input<SortableAxis>()
  /** 允许触发拖拽的区域集合，默认 `['item']`。 */
  readonly activation = input<SortableActivation[]>()
  /** `true` 禁用全部，数组禁用指定项。 */
  readonly disabled = input<boolean | SortableId[]>()
  readonly animation = input<SortableMotionOptions>()
  readonly canDrop = input<(context: SortableDropContext<TItems>) => boolean>()

  readonly itemsChange = output<TItems>()
  readonly dragStart = output<SortableDragStartEvent<TItems>>()
  readonly dragMove = output<SortableDragMoveEvent<TItems>>()
  readonly dragOver = output<SortableDragOverEvent<TItems>>()
  readonly drop = output<SortableDropEvent<TItems>>()
  readonly dragEnd = output<SortableDragEndEvent<TItems>>()
  readonly dragCancel = output<SortableDragCancelEvent<TItems>>()

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef)
  private readonly binding = useSortable<TItems>(
    () => this.createOptions(),
    this.containerId,
  )
  private cleanup: (() => void) | undefined

  protected readonly hostClassName = createHostClassName(sortableClassName, () => this.class())

  readonly snapshot = this.binding.snapshot
  readonly previewItems = this.binding.previewItems
  readonly syncOptions = this.binding.syncOptions
  readonly startDrag = this.binding.startDrag
  readonly registerContainer = this.binding.registerContainer
  readonly registerItem = this.binding.registerItem
  readonly registerHandle = this.binding.registerHandle
  readonly registerMotionTarget = this.binding.registerMotionTarget
  readonly getItemStyle = this.binding.getItemStyle
  readonly getItemState = this.binding.getItemState
  readonly getOverlayStyle = this.binding.getOverlayStyle
  readonly cancelDrag = this.binding.cancelDrag

  ngOnInit() {
    this.syncOptions()
    this.cleanup = this.registerContainer(this.containerId(), this.elementRef.nativeElement)
  }

  ngOnDestroy() {
    this.cleanup?.()
    this.binding.destroy()
  }

  stateOf(id: SortableId): SortableItemState {
    return this.getItemState(id)
  }

  /**
   * 读取某个容器的预览顺序。Angular 没有 render prop / 插槽参数，
   * 模板通过这个方法拿到拖拽中的实时顺序：`@for (id of root.previewItemsOf(); track id)`。
   */
  previewItemsOf(containerId: string = DEFAULT_SORTABLE_CONTAINER_ID): SortableId[] {
    const value = this.previewItems() as SortableItems
    return Array.isArray(value) ? value : (value[containerId] ?? [])
  }

  private createOptions(): SortableControllerOptions<TItems> {
    return {
      // required input 在构造阶段尚未赋值，这里给空数组兜底，首次同步后即为真实数据。
      items: this.items() ?? ([] as unknown as TItems),
      ...(this.axis() === undefined ? {} : { axis: this.axis() }),
      ...(this.activation() === undefined ? {} : { activation: this.activation() }),
      ...(this.disabled() === undefined ? {} : { disabled: this.disabled() }),
      ...(this.animation() === undefined ? {} : { animation: this.animation() }),
      ...(this.canDrop() === undefined ? {} : { canDrop: this.canDrop() }),
      onChange: (items) => this.itemsChange.emit(items),
      onDragStart: (event) => this.dragStart.emit(event),
      onDragMove: (event) => this.dragMove.emit(event),
      onDragOver: (event) => this.dragOver.emit(event),
      onDrop: (event) => this.drop.emit(event),
      onDragEnd: (event) => this.dragEnd.emit(event),
      onDragCancel: (event) => this.dragCancel.emit(event),
    }
  }
}
