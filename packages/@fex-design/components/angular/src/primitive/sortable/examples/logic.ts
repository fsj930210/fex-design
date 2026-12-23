import {
  sortableDemoClassNames,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import { Button } from '@fex-design/angular/primitive/button'
import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  arrayMove,
  useSortable,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core'
import { cn } from '@fex-design/utils'

/**
 * 只用逻辑入口手写 DOM：不引入任何 SortableRoot 指令。
 * 元素注册、指针会话与样式都自己接，展示 binding 的完整能力。
 */
@Component({
  selector: 'sortable-logic-example',
  standalone: true,
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './logic.html',
})
export class SortableLogicExample {
  readonly classNames = sortableDemoClassNames
  readonly itemClass = cn(sortableItemClassName, sortableDemoClassNames.row)
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly rowOf = sortableDemoRow
  readonly sortable = useSortable(
    () => ({
      items: this.items(),
      onChange: (next: SortableItems) => this.items.set(next as string[]),
    }),
    signal(DEFAULT_SORTABLE_CONTAINER_ID),
  )

  private readonly container = viewChild<ElementRef<HTMLElement>>('container')
  private readonly itemRefs = viewChildren<ElementRef<HTMLElement>>('item')

  constructor() {
    effect((onCleanup) => {
      const container = this.container()
      if (!container) return
      const ids = this.items()
      const cleanups = [
        this.sortable.registerContainer(DEFAULT_SORTABLE_CONTAINER_ID, container.nativeElement),
      ]
      this.itemRefs().forEach((ref, index) => {
        const id = ids[index]
        if (id === undefined) return
        cleanups.push(
          this.sortable.registerItem(id, DEFAULT_SORTABLE_CONTAINER_ID, ref.nativeElement),
        )
      })
      onCleanup(() => cleanups.forEach((dispose) => dispose()))
    })
  }

  previewIds(): string[] {
    return this.sortable.previewItems() as string[]
  }

  styleOf(id: string): Record<string, string> {
    return this.sortable.getItemStyle(id) as Record<string, string>
  }

  onPointerDown(event: PointerEvent, id: string) {
    this.sortable.startDrag(event, id)
  }

  shiftFirst() {
    this.items.set(arrayMove(this.items(), 0, this.items().length - 1))
  }
}
