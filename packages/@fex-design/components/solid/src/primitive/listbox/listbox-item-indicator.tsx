import { listboxItemIndicatorClassName } from '@fex-design/components-styles/listbox'
import { CheckIcon } from '@fex-design/solid/icons/check'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/solid/primitive/checkbox'
import { cn } from '@fex-design/utils'
import { type JSX, type ParentProps, splitProps } from 'solid-js'
import { useListItemContext, useListboxContext } from './listbox-context'

export function ListboxItemIndicator(props: ParentProps<JSX.HTMLAttributes<HTMLSpanElement>>) {
  const [local, rest] = splitProps(props, ['class', 'style', 'children'])
  const context = useListboxContext('ListboxItemIndicator')
  const item = useListItemContext('ListboxItemIndicator')

  if (context.checkable) {
    return (
      <CheckboxRoot
        data-slot="listbox-item-indicator"
        class={cn('shrink-0', local.class)}
        style={local.style}
        disabled={item.disabled}
        onClick={(event) => event.stopPropagation()}
      >
        <CheckboxControl
          tabIndex={-1}
          checked={item.selected}
          onChange={() => context.selectItem(item.value)}
        />
        <CheckboxIndicator />
      </CheckboxRoot>
    )
  }

  return (
    <span
      {...rest}
      aria-hidden="true"
      data-slot="listbox-item-indicator"
      class={cn(listboxItemIndicatorClassName, local.class)}
      style={local.style}
    >
      {local.children ?? <CheckIcon />}
    </span>
  )
}
