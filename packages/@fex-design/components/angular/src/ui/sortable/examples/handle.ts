import {
  sortableDemoClassNames,
  sortableDemoHandleSlot,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableHandle,
  type SortableActivation,
  type SortableClassNames,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { cn } from '@fex-design/utils'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'

@Component({
  selector: 'sortable-handle-ui-example',
  standalone: true,
  imports: [SortableRoot, SortableHandle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './handle.html',
})
export class SortableHandleUiExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly activation: SortableActivation[] = ['handle']
  readonly slotOf = sortableDemoHandleSlot
  readonly titleOf = (id: string) => sortableDemoRow(id).title
  readonly metaOf = (id: string) => sortableDemoRow(id).meta
  readonly handleClassNames: SortableClassNames = {
    item: cn(sortableDemoClassNames.row, sortableDemoClassNames.handleRow),
    handle: sortableDemoClassNames.handle,
  }

  hint() {
    return `只有把手可以拖拽，顺序：${this.items().join('、')}`
  }

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
