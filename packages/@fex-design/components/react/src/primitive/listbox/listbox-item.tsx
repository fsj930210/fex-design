import { listboxItemClassName } from '@fex-design/components-styles/listbox'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import type { ComponentProps } from 'react'
import { useCoreStore } from '@fex-design/react/hooks/use-core-store'
import { ListboxItemContext, useListboxContext } from './listbox-context'

export interface ListboxItemProps extends Omit<ComponentProps<'div'>, 'onSelect'> {
  value: SelectionValue
  disabled?: boolean | undefined
  onSelect?: ((value: SelectionValue) => void) | undefined
  /** 数据驱动列表传入：该 option 在全体 option 中的位置（aria-posinset）。 */
  posinset?: number | undefined
  /** 数据驱动列表传入：全体 option 数量（aria-setsize）。 */
  setsize?: number | undefined
}

export function ListboxItem({
  value,
  disabled = false,
  onSelect,
  posinset,
  setsize,
  className,
  onClick,
  onKeyDown,
  onPointerMove,
  onPointerLeave,
  children,
  ...props
}: ListboxItemProps) {
  const context = useListboxContext('ListboxItem')
  const navSnapshot = useCoreStore(context.nav)
  const selected = context.getSnapshot().values.includes(value)
  const itemDisabled = disabled || context.disabled
  const selectable = context.selectable || context.checkable
  const navInteractive = selectable && navSnapshot.enabled
  const active = navInteractive && navSnapshot.activeValue === value
  const itemId = `${context.listId}-${String(value)}`

  const select = () => {
    if (navInteractive) context.nav.setActiveValue(value, 'pointer')
    context.selectItem(value)
    onSelect?.(value)
  }

  return (
    <ListboxItemContext value={{ value, disabled: itemDisabled, selected }}>
      <div
        {...props}
        id={navInteractive ? itemId : props.id}
        role={selectable ? 'option' : 'listitem'}
        aria-selected={selectable ? selected : undefined}
        aria-disabled={selectable ? (itemDisabled || undefined) : undefined}
        aria-posinset={navInteractive ? posinset : undefined}
        aria-setsize={navInteractive ? setsize : undefined}
        tabIndex={navSnapshot.enabled ? -1 : selectable && !itemDisabled ? 0 : undefined}
        data-slot="listbox-item"
        data-checkable={context.checkable ? 'true' : undefined}
        data-selected={selected ? 'true' : 'false'}
        data-disabled={itemDisabled ? 'true' : undefined}
        data-active={active ? 'true' : undefined}
        className={cn(listboxItemClassName(), className)}
        onClick={
          selectable
            ? (event) => {
                onClick?.(event)
                if (event.defaultPrevented || itemDisabled) return
                select()
              }
            : onClick
        }
        onPointerMove={
          selectable
            ? (event) => {
                onPointerMove?.(event)
                if (navInteractive && !itemDisabled) context.nav.setActiveValue(value, 'pointer')
              }
            : onPointerMove
        }
        onPointerLeave={
          selectable
            ? (event) => {
                onPointerLeave?.(event)
                // 指针离开条目时清除导航高亮，否则 data-active 灰底会一直粘在最后悬停的条目上。
                if (navInteractive && !itemDisabled) context.nav.setActiveValue(undefined, 'pointer')
              }
            : onPointerLeave
        }
        onKeyDown={
          selectable
            ? (event) => {
                onKeyDown?.(event)
                if (event.defaultPrevented || itemDisabled) return
                if (navSnapshot.enabled) return
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                select()
              }
            : onKeyDown
        }
      >
        {children}
      </div>
    </ListboxItemContext>
  )
}
