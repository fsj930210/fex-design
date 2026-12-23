import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  ListboxRoot,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
} from '@fex-design/angular/primitive/listbox'

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-primitive-css-variables-example',
  standalone: true,
  imports: [ListboxRoot, ListboxItem, ListboxItemIndicator, ListboxItemLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './css-variables.html',
})
export class ListboxPrimitiveCssVariablesExample {
  protected readonly options: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'solid', label: 'Solid' },
  ]
}
