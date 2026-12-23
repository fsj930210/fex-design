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
  selector: 'listbox-primitive-selectable-example',
  standalone: true,
  imports: [ListboxRoot, ListboxItem, ListboxItemIndicator, ListboxItemLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './selectable.html',
})
export class ListboxPrimitiveSelectableExample {
  protected readonly options: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'solid', label: 'Solid' },
  ]
}
