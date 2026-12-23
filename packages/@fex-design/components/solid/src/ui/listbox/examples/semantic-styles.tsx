import { Listbox } from '@fex-design/solid/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

export default function Example() {
  return (
    <div class="grid w-full max-w-md gap-3">
      <Listbox
        selectable
        defaultValue="vue"
        options={options}
        classNames={{
          item:
            'rounded-none border border-dashed border-border px-3 data-[selected=true]:border-solid data-[selected=true]:border-primary data-[selected=true]:bg-primary/10',
          itemLabel:
            'font-mono text-xs uppercase tracking-widest text-muted-foreground group-data-[selected=true]/listbox-item:font-semibold group-data-[selected=true]/listbox-item:text-primary',
        }}
        styles={{
          root: { gap: '0.375rem' },
        }}
      />
    </div>
  )
}
