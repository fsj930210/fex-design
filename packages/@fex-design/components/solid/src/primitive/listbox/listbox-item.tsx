import { listboxItemClassName } from '@fex-design/components-styles/listbox'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import { type JSX, type ParentProps, splitProps } from 'solid-js'
import { createCoreStoreSignal } from '@fex-design/solid/primitives/create-core-store-signal'
import { ListboxItemContext, useListboxContext } from './listbox-context'

export interface ListboxItemProps extends ParentProps<
  Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onSelect'>
> {
  value: SelectionValue
  disabled?: boolean | undefined
  onSelect?: ((value: SelectionValue) => void) | undefined
  /** 数据驱动列表传入的 aria-posinset / aria-setsize。 */
  posinset?: number | undefined
  setsize?: number | undefined
}

const ITEM_PROPS = [
  'value',
  'disabled',
  'onSelect',
  'posinset',
  'setsize',
  'class',
  'children',
  'onClick',
  'onKeyDown',
  'onPointerMove',
  'onPointerLeave',
] as const

export function ListboxItem(props: ListboxItemProps) {
  const [local, rest] = splitProps(props, ITEM_PROPS)
  const context = useListboxContext('ListboxItem')
  const navSnapshot = createCoreStoreSignal(context.nav)
  const state = () => context.getSnapshot()
  const selected = () => state().values.includes(local.value)
  const disabled = () => local.disabled === true || context.disabled
  // 条目交互形态跟随 root 的可交互状态：selectable 或 checkable 任一开启即为 option。
  const selectable = () => context.selectable || context.checkable
  const navEnabled = () => navSnapshot().enabled
  const interactive = () => selectable() && navEnabled()
  const active = () => interactive() && navSnapshot().activeValue === local.value
  const itemId = () => `${context.listId}-${String(local.value)}`
  const select = () => {
    if (interactive()) context.nav.setActiveValue(local.value, 'pointer')
    context.selectItem(local.value)
    local.onSelect?.(local.value)
  }

  return (
    <ListboxItemContext.Provider
      value={{
        get value() {
          return local.value
        },
        get disabled() {
          return disabled()
        },
        get selected() {
          return selected()
        },
      }}
    >
      <div
        {...rest}
        id={navEnabled() ? itemId() : (props.id as string | undefined)}
        role={selectable() ? 'option' : 'listitem'}
        aria-selected={selectable() ? selected() : undefined}
        aria-disabled={selectable() ? (disabled() || undefined) : undefined}
        aria-posinset={interactive() ? local.posinset : undefined}
        aria-setsize={interactive() ? local.setsize : undefined}
        tabIndex={navEnabled() ? -1 : selectable() && !disabled() ? 0 : undefined}
        data-slot="listbox-item"
        data-checkable={context.checkable ? 'true' : undefined}
        data-selected={selected() ? 'true' : 'false'}
        data-disabled={disabled() ? 'true' : undefined}
        data-active={active() ? 'true' : undefined}
        class={cn(listboxItemClassName(), local.class)}
        onClick={(event) => {
          if (typeof local.onClick === 'function') local.onClick(event)
          if (!selectable()) return
          if (event.defaultPrevented || disabled()) return
          select()
        }}
        onPointerMove={(event) => {
          if (typeof local.onPointerMove === 'function') local.onPointerMove(event)
          if (!selectable()) return
          if (navEnabled() && !disabled()) context.nav.setActiveValue(local.value, 'pointer')
        }}
        onPointerLeave={(event) => {
          if (typeof local.onPointerLeave === 'function') local.onPointerLeave(event)
          // 指针离开条目时清除导航高亮，否则 data-active 灰底会一直粘在最后悬停的条目上。
          if (!selectable()) return
          if (navEnabled() && !disabled()) context.nav.setActiveValue(undefined, 'pointer')
        }}
        onKeyDown={(event) => {
          if (typeof local.onKeyDown === 'function') local.onKeyDown(event)
          if (!selectable()) return
          if (event.defaultPrevented || disabled()) return
          if (navEnabled()) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          select()
        }}
      >
        {local.children}
      </div>
    </ListboxItemContext.Provider>
  )
}
