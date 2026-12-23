import {
  sortableDemoClassNames,
  sortableDemoCssVariables,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/angular/primitive/button'
import {
  SortableRoot,
  SortableItem,
  SortableOverlay,
  type SortableItems,
} from '@fex-design/angular/primitive/sortable'
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'

@Component({
  selector: 'sortable-css-variables-example',
  standalone: true,
  imports: [SortableRoot, SortableItem, SortableOverlay, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './css-variables.html',
})
export class SortableCssVariablesExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly indigo = signal(false)
  readonly preset = computed(() => (this.indigo() ? 'indigo' : 'violet'))
  readonly cssVariables = computed(() => sortableDemoCssVariables[this.preset()])

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
