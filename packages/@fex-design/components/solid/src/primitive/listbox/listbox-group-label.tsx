import { listboxGroupLabelClassName } from '@fex-design/components-styles/listbox'
import { cn } from '@fex-design/utils'
import { type JSX, type ParentProps, splitProps } from 'solid-js'
import { useListboxContext } from './listbox-context'

export function ListboxGroupLabel(props: ParentProps<JSX.HTMLAttributes<HTMLDivElement>>) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  useListboxContext('ListboxGroupLabel')

  return (
    <div
      {...rest}
      data-slot="listbox-group-label"
      class={cn(listboxGroupLabelClassName, local.class)}
    >
      {local.children}
    </div>
  )
}
