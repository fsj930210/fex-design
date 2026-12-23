import {
  sortableDemoClassNames,
  sortableDemoCssVariables,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/angular/ui/button'
import {
  SortableRoot,
  type SortableClassNames,
  type SortableItems,
} from '@fex-design/angular/ui/sortable'
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'

@Component({
  selector: 'sortable-css-variables-ui-example',
  standalone: true,
  imports: [SortableRoot, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './css-variables.html',
})
export class SortableCssVariablesUiExample {
  readonly classNames = sortableDemoClassNames
  readonly items = signal<string[]>([...sortableDemoIds])
  readonly indigo = signal(false)
  readonly rowClassNames: SortableClassNames = { item: sortableDemoClassNames.row }
  readonly preset = computed(() => (this.indigo() ? 'indigo' : 'violet'))
  readonly cssVariables = computed(() => sortableDemoCssVariables[this.preset()])

  onChange(next: SortableItems) {
    this.items.set(next as string[])
  }
}
