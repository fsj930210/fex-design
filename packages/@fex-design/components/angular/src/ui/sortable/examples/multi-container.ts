import { sortableDemoBoard, sortableDemoClassNames } from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  type SortableClassNames,
  type SortableItems,
  type SortableRegionConfig,
} from '@fex-design/angular/ui/sortable'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'

@Component({
  selector: 'sortable-multi-container-ui-example',
  standalone: true,
  imports: [SortableRoot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './multi-container.html',
})
export class SortableMultiContainerUiExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<Record<string, string[]>>({ ...sortableDemoBoard })
  readonly regions: SortableRegionConfig[] = [
    { containerId: 'todo', label: '待办' },
    { containerId: 'done', label: '已完成' },
  ]
  readonly boardClassNames: SortableClassNames = {
    item: sortableDemoClassNames.row,
    region: sortableDemoClassNames.column,
    regionLabel: sortableDemoClassNames.columnTitle,
  }

  onChange(next: SortableItems) {
    this.items.set(next as Record<string, string[]>)
  }
}
