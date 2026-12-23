import {
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxRoot,
} from '@fex-design/solid/primitive/listbox'

const groups = [
  {
    label: '主流框架',
    items: [
      { value: 'react', label: 'React' },
      { value: 'vue', label: 'Vue' },
    ],
  },
  {
    label: '轻量方案',
    items: [
      { value: 'solid', label: 'Solid' },
      { value: 'svelte', label: 'Svelte' },
    ],
  },
]

export default function Example() {
  return (
    <div class="grid w-full max-w-md gap-3">
      <ListboxRoot>
        {groups.map((group) => (
          <ListboxGroup>
            <ListboxGroupLabel>{group.label}</ListboxGroupLabel>
            {group.items.map((option) => (
              <ListboxItem value={option.value}>
                <ListboxItemLabel>{option.label}</ListboxItemLabel>
                <ListboxItemIndicator />
              </ListboxItem>
            ))}
          </ListboxGroup>
        ))}
      </ListboxRoot>
    </div>
  )
}
