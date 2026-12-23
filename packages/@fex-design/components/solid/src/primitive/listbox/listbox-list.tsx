import {
  listboxGroupClassName,
  listboxGroupLabelClassName,
  listboxSelectAllClassName,
} from '@fex-design/components-styles/listbox'
import type {
  ListboxNavItem,
  ListboxVirtualOptions,
} from '@fex-design/core/selection/listbox-types'
import {
  findListboxVirtualActiveIndex,
  getListboxVirtualEntries,
} from '@fex-design/core/selection/listbox-virtual-entries'
import type {
  NormalizedListboxGroup,
  NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import { cn } from '@fex-design/utils'
import { createVirtualizer } from '@tanstack/solid-virtual'
import { createEffect, createMemo, For, Show, type JSX, type ParentProps } from 'solid-js'
import { createCoreStoreSignal } from '@fex-design/solid/primitives/create-core-store-signal'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/solid/primitive/checkbox'
import { useListboxContext } from './listbox-context'
import { ListboxGroup } from './listbox-group'
import { ListboxGroupLabel } from './listbox-group-label'
import { ListboxItem } from './listbox-item'

export interface ListboxItemMeta {
  posinset: number
  setsize: number
}

export interface ListboxListProps<TItem extends object> {
  groups: readonly NormalizedListboxGroup<TItem>[]
  virtual?: ListboxVirtualOptions | undefined
  renderItem: (option: NormalizedListboxOption<TItem>, meta: ListboxItemMeta) => JSX.Element
  itemClass?: string | undefined
  itemStyle?: JSX.CSSProperties | string | undefined
  groupClass?: string | undefined
  groupStyle?: JSX.CSSProperties | string | undefined
  groupLabelClass?: string | undefined
  groupLabelStyle?: JSX.CSSProperties | string | undefined
  /** checkable 时是否渲染内置全选行；默认 true。 */
  showSelectAll?: boolean | undefined
  class?: string | undefined
  style?: JSX.CSSProperties | string | undefined
}

export function ListboxList<TItem extends object>(
  props: ParentProps<ListboxListProps<TItem>>,
) {
  const context = useListboxContext('ListboxList')
  const navSnapshot = createCoreStoreSignal(context.nav)
  const bulkSnapshot = createCoreStoreSignal(context.bulk)
  let scrollElement: HTMLDivElement | undefined
  const entries = createMemo(() => getListboxVirtualEntries(props.groups))
  const optionCount = createMemo(
    () => entries().reduce((count, entry) => count + (entry.kind === 'option' ? 1 : 0), 0),
  )

  createEffect(() => {
    const items: ListboxNavItem[] = entries().flatMap((entry) =>
      entry.kind === 'option' ? [{ value: entry.option.value, disabled: entry.option.disabled }] : [],
    )
    context.nav.setNavItems(items)
  })

  const virtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
    get count() {
      return entries().length
    },
    getScrollElement: () => scrollElement ?? null,
    getItemKey: (index) => entries()[index]?.key ?? index,
    estimateSize: () => props.virtual?.itemHeight ?? 32,
    get overscan() {
      return props.virtual?.overscan ?? 4
    },
    get enabled() {
      return Boolean(props.virtual)
    },
  })

  createEffect(() => {
    if (!props.virtual || navSnapshot().interaction !== 'keyboard') return
    const index = findListboxVirtualActiveIndex(entries(), navSnapshot().activeValue)
    if (index < 0) return
    virtualizer.scrollToIndex(index, { align: 'auto' })
  })

  const renderRow = (option: NormalizedListboxOption<TItem>, posinset: number) => (
    <ListboxItem
      value={option.value}
      disabled={option.disabled}
      posinset={posinset}
      setsize={optionCount()}
      class={cn(props.itemClass)}
      style={props.itemStyle}
    >
      {props.renderItem(option, { posinset, setsize: optionCount() })}
    </ListboxItem>
  )

  const optionIndexAt = (groupIndex: number, itemIndex: number) => {
    let index = 0
    for (let g = 0; g < groupIndex; g += 1) index += props.groups[g]?.options.length ?? 0
    return index + itemIndex + 1
  }

  return (
    <div
      ref={scrollElement}
      data-slot="listbox-list"
      class={cn(
        // 数据驱动列表自身承接条目布局（与 Primitive 直接子元素走 root flex 布局对齐）
        'flex min-w-0 flex-col gap-2',
        context.orientation === 'horizontal' && 'flex-1 flex-row flex-wrap',
        props.virtual && 'max-h-72 overflow-auto',
        props.class,
      )}
      style={props.style}
    >
      <Show when={context.checkable && props.showSelectAll !== false}>
        <div
          data-slot="listbox-select-all"
          class={cn(listboxSelectAllClassName)}
          onClick={(event) => {
            event.stopPropagation()
            if (!bulkSnapshot().disabled) context.bulk.toggleAll()
          }}
        >
          <CheckboxRoot disabled={bulkSnapshot().disabled} onClick={(event) => event.stopPropagation()}>
            <CheckboxControl
              tabIndex={-1}
              checked={bulkSnapshot().checkState === 'all'}
              indeterminate={bulkSnapshot().checkState === 'some'}
              onChange={() => context.bulk.toggleAll()}
            />
            <CheckboxIndicator />
          </CheckboxRoot>
          <span>全选</span>
        </div>
      </Show>
      <Show
        when={props.virtual}
        fallback={
          <For each={props.groups}>
            {(group, groupIndex) => (
              <Show
                when={group.label !== undefined}
                fallback={
                  <For each={group.options}>
                    {(option, itemIndex) => renderRow(option, optionIndexAt(groupIndex(), itemIndex()))}
                  </For>
                }
              >
                <ListboxGroup class={cn(listboxGroupClassName, props.groupClass)} style={props.groupStyle}>
                  <ListboxGroupLabel class={cn(listboxGroupLabelClassName, props.groupLabelClass)} style={props.groupLabelStyle}>
                    {group.label as JSX.Element}
                  </ListboxGroupLabel>
                  <For each={group.options}>
                    {(option, itemIndex) => renderRow(option, optionIndexAt(groupIndex(), itemIndex()))}
                  </For>
                </ListboxGroup>
              </Show>
            )}
          </For>
        }
      >
        <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
          <For each={virtualizer.getVirtualItems()}>
            {(virtualItem) => {
              const entry = () => entries()[virtualItem.index]
              return (
                <Show when={entry()}>
                  <div
                    data-index={virtualItem.index}
                    class="absolute inset-x-0 top-0"
                    style={{ transform: `translateY(${virtualItem.start}px)` }}
                  >
                    <Show
                      when={entry()?.kind === 'option'}
                      fallback={
                        <div class={cn(listboxGroupLabelClassName, props.groupLabelClass)} style={props.groupLabelStyle}>
                          {entry()?.kind === 'group' ? (entry() as { label: JSX.Element }).label : null}
                        </div>
                      }
                    >
                      {renderRow(
                        (entry() as { option: NormalizedListboxOption<TItem> }).option,
                        (entry() as { index: number }).index + 1,
                      )}
                    </Show>
                  </div>
                </Show>
              )
            }}
          </For>
        </div>
      </Show>
    </div>
  )
}
