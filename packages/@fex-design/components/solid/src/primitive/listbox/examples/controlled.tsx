import { createSignal } from 'solid-js'
import { Button } from '@fex-design/solid/primitive/button'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'
import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  ListboxRoot,
  type ListboxChangeMeta,
} from '@fex-design/solid/primitive/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })

const initialValue = 'react'

export default function Example() {
  const [value, setValue] = createSignal<string | number | undefined>(initialValue)
  const [changedValues, setChangedValues] = createSignal<string[]>([])
  const [checked, setChecked] = createSignal<string[]>(['react'])

  return (
    <div class="grid w-full max-w-md gap-3">
      <section class="grid gap-2">
        <div class="flex flex-wrap gap-2">
          <Button onClick={() => setValue('react')}>选择 React</Button>
          <Button onClick={() => setValue('vue')}>选择 Vue</Button>
          <Button onClick={() => setValue('solid')}>选择 Solid</Button>
          <Button
            onClick={() => {
              setValue(initialValue)
              setChangedValues([])
            }}
          >
            重置
          </Button>
        </div>
        <p class="text-sm text-muted-foreground">
          当前值：{value() === undefined ? '空' : String(value())}；本次变更：
          {changedValues().length ? changedValues().join('、') : '无'}
        </p>
        <ListboxRoot selectable
          value={value()}
          onChange={(next, meta: ListboxChangeMeta) => {
            setValue(next as string | number | undefined)
            setChangedValues(meta.changedValues.map(String))
          }}
        >
          {options.map((option) => (
            <ListboxItem value={option.value}>
              <ListboxItemLabel>{option.label}</ListboxItemLabel>
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </ListboxRoot>
      </section>
      <section class="grid gap-2">
        <p class="text-sm text-muted-foreground">非受控：默认选中 Solid</p>
        <ListboxRoot selectable defaultValue="solid">
          {options.map((option) => (
            <ListboxItem value={option.value}>
              <ListboxItemLabel>{option.label}</ListboxItemLabel>
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </ListboxRoot>
      </section>
      <section class="grid gap-2">
        <div class="flex flex-wrap gap-2">
          <Button onClick={() => setChecked(['react', 'vue', 'solid'])}>全选</Button>
          <Button onClick={() => setChecked([])}>清空</Button>
        </div>
        <p class="text-sm text-muted-foreground">
          受控勾选：{checked().length ? checked().join('、') : '无'}
        </p>
        <ListboxRoot
          checkable
          value={checked()}
          onChange={(next) => setChecked((next as (string | number)[]).map(String))}
        >
          <ListboxList
            groups={groups}
            renderItem={(option) => (
              <>
                <ListboxItemIndicator />
                <ListboxItemLabel>{option.data.label}</ListboxItemLabel>
              </>
            )}
          />
        </ListboxRoot>
      </section>
    </div>
  )
}
