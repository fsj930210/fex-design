import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Button } from '@fex-design/angular/ui/button'
import { Listbox, type ListboxChangeMeta } from '@fex-design/angular/ui/listbox'

interface Option {
  value: string
  label: string
}

const initialValue = 'react'

@Component({
  selector: 'listbox-ui-controlled-example',
  standalone: true,
  imports: [Button, Listbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './controlled.html',
})
export class ListboxUiControlledExample {
  protected readonly options: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'solid', label: 'Solid' },
  ]
  protected readonly value = signal<string | number | undefined>(initialValue)
  protected readonly changedValues = signal<string[]>([])
  protected readonly checked = signal<string[]>(['react'])

  protected handleCheckChange(
    event: [string | number | (string | number)[] | undefined, ListboxChangeMeta],
  ) {
    this.checked.set(Array.isArray(event[0]) ? event[0].map(String) : [])
  }

  protected handleChange(
    event: [string | number | (string | number)[] | undefined, ListboxChangeMeta],
  ) {
    this.value.set(event[0] as string | number | undefined)
    this.changedValues.set(event[1].changedValues.map(String))
  }

  protected reset() {
    this.value.set(initialValue)
    this.changedValues.set([])
  }
}
