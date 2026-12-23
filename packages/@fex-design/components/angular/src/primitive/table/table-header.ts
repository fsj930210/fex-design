import { Directive, input } from '@angular/core'
import { tableHeaderClassName } from '@fex-design/components-styles/table'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

export interface TableHeaderProps {
  class?: string
}

@Directive({
  selector: 'thead[tableHeader]',
  standalone: true,
  host: { '[class]': 'hostClassName()', 'data-slot': 'table-header' },
})
export class TableHeader {
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(tableHeaderClassName, () => this.class())
}
