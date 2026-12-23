import { sortableDemoClassNames, sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/angular/ui/button'
import {
  SortableRoot,
  type SortableClassNames,
  type SortableDragCancelEvent,
  type SortableDragEndEvent,
  type SortableDragOverEvent,
  type SortableDragStartEvent,
  type SortableDropEvent,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'

interface EventLine {
  key: number
  text: string
}

@Component({
  selector: 'sortable-controlled-ui-example',
  standalone: true,
  imports: [SortableRoot, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './controlled.html',
})
export class SortableControlledUiExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly events = signal<EventLine[]>([])
  readonly rowClassNames: SortableClassNames = { item: sortableDemoClassNames.row }
  private sequence = 0

  hint() {
    return `外部顺序：${this.items().join('、')}`
  }

  private push(text: string) {
    this.sequence += 1
    this.events.update((current) => [{ key: this.sequence, text }, ...current].slice(0, 4))
  }

  onChange(next: SortableItems) {
    this.items.set(next as string[])
    this.push(`change → ${this.items().join('、')}`)
  }

  onDragStart(event: SortableDragStartEvent<SortableItems>) {
    this.push(`dragStart → ${event.active.id}`)
  }

  onDragOver(event: SortableDragOverEvent<SortableItems>) {
    this.push(`dragOver → ${event.over ? event.over.id : '无'}`)
  }

  onDrop(event: SortableDropEvent<SortableItems>) {
    this.push(`drop → ${event.over.id}`)
  }

  onDragEnd(event: SortableDragEndEvent<SortableItems>) {
    this.push(`dragEnd → dropped=${event.dropped}`)
  }

  onDragCancel(event: SortableDragCancelEvent<SortableItems>) {
    this.push(`dragCancel → ${event.reason}`)
  }

  reset() {
    this.items.set([...sortableDemoIds])
  }

  reverse() {
    // oxlint-disable-next-line unicorn/no-array-reverse -- 先复制再反转，不修改原数组
    this.items.update((current) => [...current].reverse())
  }
}
