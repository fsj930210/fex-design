import { listboxItemIndicatorClassName } from '@fex-design/components-styles/listbox'
import { CheckIcon } from '@fex-design/react/icons/check'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/react/primitive/checkbox'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'
import { useListboxContext, useListItemContext } from './listbox-context'

export function ListboxItemIndicator({
  className,
  style,
  children,
}: ComponentProps<'span'>) {
  const context = useListboxContext('ListboxItemIndicator')
  const item = useListItemContext('ListboxItemIndicator')

  if (context.checkable) {
    return (
      <CheckboxRoot
        data-slot="listbox-item-indicator"
        className={cn('shrink-0', className)}
        style={style}
        disabled={item.disabled}
        onClick={(event) => event.stopPropagation()}
      >
        <CheckboxControl
          tabIndex={-1}
          checked={item.selected}
          onChange={(event) => {
            if (!event.defaultPrevented) context.selectItem(item.value)
          }}
        />
        <CheckboxIndicator />
      </CheckboxRoot>
    )
  }

  return (
    <span
      aria-hidden="true"
      data-slot="listbox-item-indicator"
      className={cn(listboxItemIndicatorClassName, className)}
      style={style}
    >
      {children ?? <CheckIcon />}
    </span>
  )
}
