import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
} from '@fex-design/solid/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const options = Array.from({ length: 1000 }, (_, index) => ({
  value: index,
  label: `项目 ${index + 1}`,
}))
const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })

export default function Example() {
  return (
    <div class="grid w-full max-w-md gap-3">
      <ListboxRoot>
        <ListboxList
          groups={groups}
          virtual={{ itemHeight: 32, overscan: 4 }}
          renderItem={(option) => <ListboxItemLabel>{option.label as string}</ListboxItemLabel>}
        />
      </ListboxRoot>
    </div>
  )
}
