import { sortableDemoClassNames, sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableItem,
  SortableOverlay,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { cn } from '@fex-design/utils'

@Component({
  selector: 'sortable-axis-example',
  standalone: true,
  imports: [SortableRoot, SortableItem, SortableOverlay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './axis.html',
})
export class SortableAxisExample {
  readonly classNames = sortableDemoClassNames
  readonly axisItemClass = cn(sortableDemoClassNames.row, sortableDemoClassNames.axisItem)
  readonly vertical = signal<string[]>([...sortableDemoIds])
  readonly horizontal = signal<string[]>(sortableDemoIds.slice(0, 3))

  onVerticalChange(next: SortableItems) {
    this.vertical.set(next as string[])
  }

  onHorizontalChange(next: SortableItems) {
    this.horizontal.set(next as string[])
  }
}
