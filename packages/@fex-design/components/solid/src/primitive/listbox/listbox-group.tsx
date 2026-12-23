import { listboxGroupClassName } from '@fex-design/components-styles/listbox'
import { cn } from '@fex-design/utils'
import { type JSX, type ParentProps, splitProps } from 'solid-js'
import { useListboxContext } from './listbox-context'

export function ListboxGroup(props: ParentProps<JSX.HTMLAttributes<HTMLDivElement>>) {
  const [local, rest] = splitProps(props, ['class', 'children'])
  const context = useListboxContext('ListboxGroup')

  return (
    <div
      {...rest}
      role="group"
      data-slot="listbox-group"
      data-orientation={context.orientation}
      class={cn(listboxGroupClassName, local.class)}
    >
      {local.children}
    </div>
  )
}
