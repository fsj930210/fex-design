import { sortableDemoClassNames, sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  type SortableClassNames,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { cn } from '@fex-design/utils'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'

@Component({
  selector: 'sortable-overlay-ui-example',
  standalone: true,
  imports: [SortableRoot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './overlay.html',
})
export class SortableOverlayUiExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<string[]>([...sortableDemoIds])
  // overlay 不写就自动沿用 item 样式；这里额外加重一档，演示 overlay 可以单独覆盖。
  readonly rowClassNames: SortableClassNames = {
    item: sortableDemoClassNames.row,
    overlay: cn(sortableDemoClassNames.row, sortableDemoClassNames.overlayLift),
  }

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
