import { Directive, input } from '@angular/core'
import { tableRowClassName } from '@fex-design/components-styles/table'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

export interface TableRowProps {
  class?: string
}

@Directive({
  selector: 'tr[tableRow]',
  standalone: true,
  host: { '[class]': 'hostClassName()', 'data-slot': 'table-row' },
})
export class TableRow {
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(tableRowClassName, () => this.class())
}
