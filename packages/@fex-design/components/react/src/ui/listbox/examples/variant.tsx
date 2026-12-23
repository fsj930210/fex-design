import { Listbox } from '@fex-design/react/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

export default function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-6 md:grid-cols-2">
      <section className="grid min-w-0 gap-2">
        <h3>中性默认</h3>
        <Listbox options={options} />
      </section>
      <section className="grid min-w-0 gap-2">
        <h3>card 卡片外观</h3>
        <Listbox options={options} variant="card" />
      </section>
    </div>
  )
}
