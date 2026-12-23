import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
  ListboxItemIndicator,
} from '@fex-design/solid/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'angular', label: 'Angular' },
  { value: 'qwik', label: 'Qwik' },
  { value: 'preact', label: 'Preact' },
  { value: 'lit', label: 'Lit' },
]

export default function Example() {
  const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })
  return (
    <div class="grid w-full max-w-md gap-3">
      <ListboxRoot checkable defaultValue={['react', 'vue']}>
        <ListboxList
          groups={groups}
          renderItem={(option) => (
            <>
              <ListboxItemIndicator />
              <ListboxItemLabel>{option.label as string}</ListboxItemLabel>
            </>
          )}
        />
      </ListboxRoot>
    </div>
  )
}
