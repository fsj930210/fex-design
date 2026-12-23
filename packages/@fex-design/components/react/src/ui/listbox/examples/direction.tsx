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
        <h3>LTR</h3>
        <Listbox options={options} dir="ltr" />
      </section>
      <section className="grid min-w-0 gap-2">
        <h3>RTL</h3>
        <Listbox options={options} dir="rtl" />
      </section>
    </div>
  )
}
