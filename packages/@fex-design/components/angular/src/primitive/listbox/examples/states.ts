import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  ListboxRoot,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
} from '@fex-design/angular/primitive/listbox'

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
  selector: 'listbox-primitive-states-example',
  standalone: true,
  imports: [ListboxRoot, ListboxItem, ListboxItemIndicator, ListboxItemLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './states.html',
})
export class ListboxPrimitiveStatesExample {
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
