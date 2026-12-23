import { ChangeDetectionStrategy, Component } from '@angular/core'
import { Listbox } from '@fex-design/angular/ui/listbox'

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-ui-group-example',
  standalone: true,
  imports: [Listbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './group.html',
})
export class ListboxUiGroupExample {
  protected readonly options: Array<{ label: string; options: Option[] }> = [
    {
      label: '主流框架',
      options: [
        { value: 'react', label: 'React' },
        { value: 'vue', label: 'Vue' },
      ],
    },
    {
      label: '轻量方案',
      options: [
        { value: 'solid', label: 'Solid' },
        { value: 'svelte', label: 'Svelte' },
      ],
    },
  ]
}
