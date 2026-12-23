import { Listbox } from '@fex-design/solid/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

export default function Example() {
  return (
    <div class="grid w-full max-w-2xl gap-3">
      <Listbox
        options={options}
        orientation="horizontal"
       
        indicator={false}
      />
    </div>
  )
}
