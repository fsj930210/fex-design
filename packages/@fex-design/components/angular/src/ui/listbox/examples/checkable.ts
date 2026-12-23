import { ChangeDetectionStrategy, Component } from '@angular/core'
import { Listbox } from '@fex-design/angular/ui/listbox'

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-ui-checkable-example',
  standalone: true,
  imports: [Listbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-md gap-3">
      <div
        listbox
        [options]="options"
        checkable
        [defaultValue]="['react', 'vue']"
      ></div>
    </div>
  `,
})
export class ListboxUiCheckableExample {
  protected readonly options: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'solid', label: 'Solid' },
    { value: 'svelte', label: 'Svelte' },
    { value: 'angular', label: 'Angular' },
    { value: 'qwik', label: 'Qwik' },
    { value: 'preact', label: 'Preact' },
    { value: 'lit', label: 'Lit' },
  ]
}
