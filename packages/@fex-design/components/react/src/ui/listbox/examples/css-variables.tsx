import type { CSSProperties } from 'react'
import { Listbox } from '@fex-design/react/ui/listbox'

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
} as CSSProperties

export default function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-6 md:grid-cols-2">
      <section className="grid min-w-0 gap-2">
        <h3>中性默认</h3>
        <Listbox options={options} />
      </section>
      <section className="grid min-w-0 gap-2">
        <h3>品牌色主题</h3>
        <Listbox options={options} style={brandTheme} />
      </section>
    </div>
  )
}
