import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxRoot,
} from '@fex-design/react/primitive/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

function ItemList() {
  return (
    <>
      {options.map((option) => (
        <ListboxItem key={option.value} value={option.value}>
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      ))}
    </>
  )
}

export default function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-6 md:grid-cols-2">
      <section className="grid min-w-0 gap-2">
        <h3>中性默认</h3>
        <ListboxRoot>
          <ItemList />
        </ListboxRoot>
      </section>
      <section className="grid min-w-0 gap-2">
        <h3>card 卡片外观</h3>
        <ListboxRoot variant="card">
          <ItemList />
        </ListboxRoot>
      </section>
    </div>
  )
}
