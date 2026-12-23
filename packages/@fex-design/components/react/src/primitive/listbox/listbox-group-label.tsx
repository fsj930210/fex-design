import { listboxGroupLabelClassName } from '@fex-design/components-styles/listbox'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'
import { useListboxContext } from './listbox-context'

export function ListboxGroupLabel({ className, ...props }: ComponentProps<'div'>) {
  useListboxContext('ListboxGroupLabel')

  return (
    <div
      {...props}
      data-slot="listbox-group-label"
      className={cn(listboxGroupLabelClassName, className)}
    />
  )
}
