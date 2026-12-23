import { ChangeDetectionStrategy, Component } from '@angular/core'
import { Listbox } from '@fex-design/angular/ui/listbox'

interface StateItem {
  value: string
  label: string
  disabled: boolean
}

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-ui-states-example',
  standalone: true,
  imports: [Listbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './states.html',
})
export class ListboxUiStatesExample {
  protected readonly items: StateItem[] = [
    { value: 'unselected', label: '未选中', disabled: false },
    { value: 'selected', label: '已选中', disabled: false },
    { value: 'disabled', label: '禁用', disabled: true },
    { value: 'disabled-selected', label: '禁用且已选中', disabled: true },
  ]

  protected readonly checkItems: StateItem[] = [
    { value: 'unchecked', label: '未勾选', disabled: false },
    { value: 'checked', label: '已勾选', disabled: false },
    { value: 'disabled', label: '禁用', disabled: true },
    { value: 'disabled-checked', label: '禁用且已勾选', disabled: true },
  ]

  protected readonly disabledOptions: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
  ]
}
