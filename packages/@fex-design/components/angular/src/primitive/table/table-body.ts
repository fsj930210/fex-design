import { Directive, input } from '@angular/core'
import { tableBodyClassName } from '@fex-design/components-styles/table'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

export interface TableBodyProps {
  class?: string
}

@Directive({
  selector: 'tbody[tableBody]',
  standalone: true,
  host: { '[class]': 'hostClassName()', 'data-slot': 'table-body' },
})
export class TableBody {
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(tableBodyClassName, () => this.class())
}
