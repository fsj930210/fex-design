import { booleanAttribute, Directive, input } from '@angular/core'
import {
  tableFooterClassName,
  tableFooterStickyClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

export interface TableFooterProps {
  sticky?: boolean
  class?: string
}

@Directive({
  selector: 'tfoot[tableFooter]',
  standalone: true,
  host: { '[class]': 'hostClassName()', 'data-slot': 'table-footer' },
})
export class TableFooter {
  readonly sticky = input(false, { transform: booleanAttribute })
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(
    () => cn(tableFooterClassName, this.sticky() && tableFooterStickyClassName),
    () => this.class(),
  )
}
