import { Listbox } from '@fex-design/solid/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

export default function Example() {
  return (
    <div class="grid w-full max-w-md gap-3">
      <Listbox selectable options={options} multiple defaultValue={['react', 'solid']} />
    </div>
  )
}
