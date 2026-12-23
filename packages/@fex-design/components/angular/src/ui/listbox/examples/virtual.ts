import { ChangeDetectionStrategy, Component } from '@angular/core'
import { Listbox } from '@fex-design/angular/ui/listbox'

interface Option {
  value: number
  label: string
}

@Component({
  selector: 'listbox-ui-virtual-example',
  standalone: true,
  imports: [Listbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './virtual.html',
})
export class ListboxUiVirtualExample {
  protected readonly options: Option[] = Array.from({ length: 1000 }, (_, index) => ({
    value: index,
    label: `项目 ${index + 1}`,
  }))
  protected readonly virtual = { itemHeight: 32, overscan: 4 }
}
