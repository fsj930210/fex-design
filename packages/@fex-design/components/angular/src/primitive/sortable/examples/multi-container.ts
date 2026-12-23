import { sortableDemoBoard, sortableDemoClassNames } from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableItem,
  SortableOverlay,
  SortableRegion,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core'

@Component({
  selector: 'sortable-multi-container-example',
  standalone: true,
  imports: [SortableRoot, SortableItem, SortableOverlay, SortableRegion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './multi-container.html',
})
export class SortableMultiContainerExample {
  readonly classNames = sortableDemoClassNames
  readonly columns = [
    { containerId: 'todo', title: '待办' },
    { containerId: 'done', title: '已完成' },
  ]
  readonly items = signal<Record<string, string[]>>({ ...sortableDemoBoard })
  readonly root = viewChild.required<SortableRoot>('root')
  readonly activeId = computed(() => this.root().snapshot().activeId)

  onChange(next: SortableItems) {
    this.items.set(next as Record<string, string[]>)
  }
}
