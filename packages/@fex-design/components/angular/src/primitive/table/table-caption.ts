import { Directive, input } from '@angular/core'
import { tableCaptionClassName } from '@fex-design/components-styles/table'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

export interface TableCaptionProps {
  class?: string
}

@Directive({
  selector: 'caption[tableCaption]',
  standalone: true,
  host: { '[class]': 'hostClassName()', 'data-slot': 'table-caption' },
})
export class TableCaption {
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(tableCaptionClassName, () => this.class())
}
