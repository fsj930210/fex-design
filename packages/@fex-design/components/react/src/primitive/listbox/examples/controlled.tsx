import { useState } from 'react'
import { Button } from '@fex-design/react/primitive/button'
import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  ListboxRoot,
  type ListboxChangeMeta,
} from '@fex-design/react/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })

const initialValue = 'react'

export default function Example() {
  const [value, setValue] = useState<string | number | undefined>(initialValue)
  const [changedValues, setChangedValues] = useState<string[]>([])
  const [checked, setChecked] = useState<string[]>(['react'])

  return (
    <div className="grid w-full max-w-md gap-3">
      <section className="grid gap-2">
        <div className="flex flex-wrap gap-2">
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
        <p className="text-sm text-muted-foreground">
          当前值：{value === undefined ? '空' : String(value)}；本次变更：
          {changedValues.length ? changedValues.join('、') : '无'}
        </p>
        <ListboxRoot selectable
          value={value}
          onChange={(next, meta: ListboxChangeMeta) => {
            setValue(next as string | number | undefined)
            setChangedValues(meta.changedValues.map(String))
          }}
        >
          {options.map((option) => (
            <ListboxItem key={option.value} value={option.value}>
              <ListboxItemLabel>{option.label}</ListboxItemLabel>
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </ListboxRoot>
      </section>
      <section className="grid gap-2">
        <p className="text-sm text-muted-foreground">非受控：默认选中 Solid</p>
        <ListboxRoot selectable defaultValue="solid">
          {options.map((option) => (
            <ListboxItem key={option.value} value={option.value}>
              <ListboxItemLabel>{option.label}</ListboxItemLabel>
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </ListboxRoot>
      </section>
      <section className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setChecked(['react', 'vue', 'solid'])}>全选</Button>
          <Button onClick={() => setChecked([])}>清空</Button>
        </div>
        <p className="text-sm text-muted-foreground">
          受控勾选：{checked.length ? checked.join('、') : '无'}
        </p>
        <ListboxRoot
          checkable
          value={checked}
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
