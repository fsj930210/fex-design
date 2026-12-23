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

const brandTheme = {
  '--listbox-item-min-height': '4.5rem',
  '--listbox-item-radius': '0.75rem',
  '--listbox-item-background': '#faf5ff',
  '--listbox-item-hover-background': '#f3e8ff',
}

function ItemList() {
  return (
    <>
      {options.map((option) => (
        <ListboxItem value={option.value}>
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      ))}
    </>
  )
}

export default function Example() {
  return (
    <div class="grid w-full max-w-2xl gap-6 md:grid-cols-2">
      <section class="grid min-w-0 gap-2">
        <h3>中性默认</h3>
        <ListboxRoot>
          <ItemList />
        </ListboxRoot>
      </section>
      <section class="grid min-w-0 gap-2">
        <h3>品牌色主题</h3>
        <ListboxRoot style={brandTheme}>
          <ItemList />
        </ListboxRoot>
      </section>
    </div>
  )
}
