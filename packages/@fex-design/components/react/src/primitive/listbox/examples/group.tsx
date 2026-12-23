import {
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxRoot,
} from '@fex-design/react/primitive/listbox'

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
    <div className="grid w-full max-w-md gap-3">
      <ListboxRoot>
        {groups.map((group) => (
          <ListboxGroup key={group.label}>
            <ListboxGroupLabel>{group.label}</ListboxGroupLabel>
            {group.items.map((option) => (
              <ListboxItem key={option.value} value={option.value}>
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
