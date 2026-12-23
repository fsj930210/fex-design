import { useState } from 'react'
import { Button } from '@fex-design/react/ui/button'
import { Listbox, type ListboxChangeMeta } from '@fex-design/react/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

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
        <Listbox selectable
          options={options}
          value={value}
          onChange={(next, meta: ListboxChangeMeta) => {
            setValue(next as string | number | undefined)
            setChangedValues(meta.changedValues.map(String))
          }}
        />
      </section>
      <section className="grid gap-2">
        <p className="text-sm text-muted-foreground">非受控：默认选中 Solid</p>
        <Listbox selectable options={options} defaultValue="solid" />
      </section>
      <section className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setChecked(['react', 'vue', 'solid'])}>全选</Button>
          <Button onClick={() => setChecked([])}>清空</Button>
        </div>
        <p className="text-sm text-muted-foreground">
          受控勾选：{checked.length ? checked.join('、') : '无'}
        </p>
        <Listbox
          checkable
          options={options}
          value={checked}
          onChange={(next) => setChecked((next as (string | number)[]).map(String))}
        />
      </section>
    </div>
  )
}
