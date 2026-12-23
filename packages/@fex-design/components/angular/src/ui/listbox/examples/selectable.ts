import { ChangeDetectionStrategy, Component } from '@angular/core'
import { Listbox } from '@fex-design/angular/ui/listbox'

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-ui-selectable-example',
  standalone: true,
  imports: [Listbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './selectable.html',
})
export class ListboxUiSelectableExample {
  protected readonly options: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'solid', label: 'Solid' },
  ]
}
