import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  ListboxRoot,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
} from '@fex-design/angular/primitive/listbox'

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-primitive-group-example',
  standalone: true,
  imports: [
    ListboxRoot,
    ListboxGroup,
    ListboxGroupLabel,
    ListboxItem,
    ListboxItemIndicator,
    ListboxItemLabel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './group.html',
})
export class ListboxPrimitiveGroupExample {
  protected readonly groups: Array<{ label: string; items: Option[] }> = [
    {
      label: '主流框架',
      items: [
        { value: 'react', label: 'React' },
        { value: 'vue', label: 'Vue' },
      ],
    },
    {
      label: '轻量方案',
      items: [
        { value: 'solid', label: 'Solid' },
        { value: 'svelte', label: 'Svelte' },
      ],
    },
  ]
}
