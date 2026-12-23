import {
  sortableDemoClassNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableItem,
  SortableOverlay,
  type SortableDragCancelEvent,
  type SortableDragStartEvent,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core'

@Component({
  selector: 'sortable-basic-example',
  standalone: true,
  imports: [SortableRoot, SortableItem, SortableOverlay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './basic.html',
})
export class SortableBasicExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly hint = signal(sortableDemoInitialHint)
  readonly root = viewChild.required<SortableRoot>('root')
  readonly activeId = computed(() => this.root().snapshot().activeId)

  onChange(next: SortableItems) {
    this.items.set(next as string[])
    this.hint.set(`当前顺序：${this.items().join('、')}`)
  }

  onDragStart(event: SortableDragStartEvent<SortableItems>) {
    this.hint.set(`正在拖动「${event.active.id}」`)
  }

  onDragCancel(event: SortableDragCancelEvent<SortableItems>) {
    this.hint.set(`已取消拖拽（${event.reason}）`)
  }
}
