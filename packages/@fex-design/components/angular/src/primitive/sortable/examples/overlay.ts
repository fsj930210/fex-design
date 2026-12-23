import { sortableDemoClassNames, sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableItem,
  SortableOverlay,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import { cn } from '@fex-design/utils'
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core'

@Component({
  selector: 'sortable-overlay-example',
  standalone: true,
  imports: [SortableRoot, SortableItem, SortableOverlay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './overlay.html',
})
export class SortableOverlayExample {
  readonly classNames = sortableDemoClassNames
  readonly overlayClass = cn(sortableDemoClassNames.row, sortableDemoClassNames.overlayLift)
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly root = viewChild.required<SortableRoot>('root')
  readonly activeId = computed(() => this.root().snapshot().activeId)

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
