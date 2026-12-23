import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ListboxRoot, ListboxList, ListboxItemLabel } from '@fex-design/angular/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

interface Option {
  value: number
  label: string
}

@Component({
  selector: 'listbox-primitive-virtual-example',
  standalone: true,
  imports: [ListboxRoot, ListboxList, ListboxItemLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './virtual.html',
})
export class ListboxPrimitiveVirtualExample {
  protected readonly options: Option[] = Array.from({ length: 1000 }, (_, index) => ({
    value: index,
    label: `项目 ${index + 1}`,
  }))
  protected readonly groups = normalizeListboxOptions(this.options, {
    value: 'value',
    label: 'label',
  })
  protected readonly virtual = { itemHeight: 32, overscan: 4 }
}
