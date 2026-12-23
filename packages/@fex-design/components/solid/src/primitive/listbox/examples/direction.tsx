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
        <h3>LTR</h3>
        <ListboxRoot dir="ltr">
          <ItemList />
        </ListboxRoot>
      </section>
      <section class="grid min-w-0 gap-2">
        <h3>RTL</h3>
        <ListboxRoot dir="rtl">
          <ItemList />
        </ListboxRoot>
      </section>
    </div>
  )
}
