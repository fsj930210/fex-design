import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxRoot,
} from '@fex-design/solid/primitive/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

export default function Example() {
  return (
    <div class="grid w-full max-w-md gap-3">
      <ListboxRoot selectable multiple defaultValue={['react', 'solid']}>
        {options.map((option) => (
          <ListboxItem value={option.value}>
            <ListboxItemLabel>{option.label}</ListboxItemLabel>
            <ListboxItemIndicator />
          </ListboxItem>
        ))}
      </ListboxRoot>
    </div>
  )
}
