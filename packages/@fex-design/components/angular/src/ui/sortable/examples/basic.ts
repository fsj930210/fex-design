import {
  sortableDemoClassNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  type SortableClassNames,
  type SortableDragCancelEvent,
  type SortableDragStartEvent,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'

@Component({
  selector: 'sortable-basic-ui-example',
  standalone: true,
  imports: [SortableRoot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './basic.html',
})
export class SortableBasicUiExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly hint = signal(sortableDemoInitialHint)
  readonly rowClassNames: SortableClassNames = {
    item: sortableDemoClassNames.row,
  }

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
