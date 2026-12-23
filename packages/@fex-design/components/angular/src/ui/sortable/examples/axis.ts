import { sortableDemoClassNames, sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  type SortableClassNames,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { cn } from '@fex-design/utils'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'

@Component({
  selector: 'sortable-axis-ui-example',
  standalone: true,
  imports: [SortableRoot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './axis.html',
})
export class SortableAxisUiExample {
  readonly classNames = sortableDemoClassNames
  readonly vertical = signal<string[]>([...sortableDemoIds])
  readonly horizontal = signal<string[]>(sortableDemoIds.slice(0, 3))
  readonly verticalClassNames: SortableClassNames = { item: sortableDemoClassNames.row }
  readonly horizontalClassNames: SortableClassNames = {
    item: cn(sortableDemoClassNames.row, sortableDemoClassNames.axisItem),
  }

  onVerticalChange(next: SortableItems) {
    this.vertical.set(next as string[])
  }

  onHorizontalChange(next: SortableItems) {
    this.horizontal.set(next as string[])
  }
}
