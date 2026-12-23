import { sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import {
  SortableRoot,
  SortableHandle,
  type SortableClassNames,
  type SortableItems,
  type SortableStyles,
} from '@fex-design/angular/ui/sortable'
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'

@Component({
  selector: 'sortable-semantic-styles-ui-example',
  standalone: true,
  imports: [SortableRoot, SortableHandle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './semantic-styles.html',
})
export class SortableSemanticStylesUiExample {
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly semanticClassNames: SortableClassNames = {
    root: 'rounded-lg bg-violet-50/60 p-2',
    item: 'bg-white ring-1 ring-violet-200',
    handle: 'text-violet-500',
    overlay: 'bg-white ring-1 ring-violet-300',
  }
  readonly semanticStyles: SortableStyles = {
    item: 'border-radius: 0.75rem',
    overlay: 'border-radius: 0.75rem',
  }

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
