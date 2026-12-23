import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  ListboxRoot,
  useListboxContext,
} from '@fex-design/react/primitive/listbox'
import { CheckIcon } from '@fex-design/react/icons/check'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const options = Array.from({ length: 1000 }, (_, index) => ({
  value: index,
  label: `项目 ${index + 1}`,
}))

function Row({ option }: { option: { value: number; label: string } }) {
  const context = useListboxContext('Row')
  const selected = context.getSnapshot().values.includes(option.value)
  return (
    <>
      <ListboxItemLabel>{option.label}</ListboxItemLabel>
      {selected ? (
        <ListboxItemIndicator>
          <CheckIcon />
        </ListboxItemIndicator>
      ) : null}
    </>
  )
}

export default function Example() {
  const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })
  return (
    <div className="grid w-full max-w-md gap-3">
      <ListboxRoot>
        <ListboxList
          groups={groups}
          virtual={{ itemHeight: 32, overscan: 4 }}
          renderItem={(option) => <Row option={option.data} />}
        />
      </ListboxRoot>
    </div>
  )
}
