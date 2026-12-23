import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Button } from '@fex-design/angular/primitive/button'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'
import {
  ListboxRoot,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  type ListboxChangeMeta,
} from '@fex-design/angular/primitive/listbox'
import type { SelectionValue } from '@fex-design/core/selection/types'

interface Option {
  value: string
  label: string
}

const initialValue = 'react'

@Component({
  selector: 'listbox-primitive-controlled-example',
  standalone: true,
  imports: [Button, ListboxRoot, ListboxItem, ListboxItemIndicator, ListboxItemLabel, ListboxList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './controlled.html',
})
export class ListboxPrimitiveControlledExample {
  protected readonly options: Option[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'solid', label: 'Solid' },
  ]
  protected readonly groups = normalizeListboxOptions(this.options, {
    value: 'value',
    label: 'label',
  })
  protected readonly value = signal<string | number | undefined>(initialValue)
  protected readonly changedValues = signal<string[]>([])
  protected readonly checked = signal<SelectionValue[]>(['react'])

  protected handleCheckChange(
    event: [string | number | (string | number)[] | undefined, ListboxChangeMeta] | Event,
  ) {
    // 根元素上的 (change) 会同时收到 ListboxRoot 的组件输出和 checkbox 原生 change 冒泡；
    // 只接受组件输出的 tuple，否则原生事件会把受控值误清空。
    if (!(Array.isArray(event) && Array.isArray(event[0]))) return
    this.checked.set(event[0].map(String))
  }

  protected handleChange(
    event: [string | number | (string | number)[] | undefined, ListboxChangeMeta],
  ) {
    this.value.set(event[0] as string | number | undefined)
    this.changedValues.set(event[1].changedValues.map(String))
  }

  protected isChecked(value: string | number) {
    return this.checked().includes(value)
  }

  protected reset() {
    this.value.set(initialValue)
    this.changedValues.set([])
  }
}
