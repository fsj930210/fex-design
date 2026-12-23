import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  ListboxRoot,
  ListboxItem,
  ListboxItemLabel,
} from '@fex-design/angular/primitive/listbox'

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-primitive-orientation-example',
  standalone: true,
  imports: [ListboxRoot, ListboxItem, ListboxItemLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './orientation.html',
})
export class ListboxPrimitiveOrientationExample {
  protected readonly options: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'solid', label: 'Solid' },
  ]
}
