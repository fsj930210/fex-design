import { mergeStyle } from '@fex-design/solid/primitives/merge-style'
import { groupSelectOptions } from '@fex-design/core/select/filter-options'
import { handleSelectKeyDown } from '@fex-design/core/select/keyboard'
import {
  findSelectVirtualActiveIndex,
  getSelectVirtualEntries,
} from '@fex-design/core/select/virtual-entries'
import type {
  SelectFilterOption,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import {
  selectContentClassName,
  selectEmptyClassName,
  selectGroupLabelClassName,
  selectListClassName,
  selectLoadingClassName,
  selectOptionClassName,
  selectOptionIndicatorClassName,
  selectOptionLabelClassName,
} from '@fex-design/components-styles/select'
import { cn } from '@fex-design/utils'
import { createVirtualizer } from '@tanstack/solid-virtual'
import {
  createEffect,
  createMemo,
  For,
  onCleanup,
  useContext,
  Show,
  type JSX,
  type ParentProps,
  type ComponentProps,
} from 'solid-js'
import { CheckIcon } from '@fex-design/solid/icons/check'
import { PopoverContent, PopoverPortal } from '../popover'
import { PopoverContext } from '../popover/popover-context'
import { useSelect } from './select-context'

export function SelectContent(
  props: ParentProps<{
    popoverContentProps?: Omit<ComponentProps<typeof PopoverContent>, 'children'> | undefined
    portalProps?: Omit<ComponentProps<typeof PopoverPortal>, 'children'> | undefined
    listProps?: Omit<ComponentProps<typeof SelectList>, 'children'> | undefined
    style?: JSX.CSSProperties | string | undefined
    class?: string
    popupRender?: (menu: JSX.Element, context: { close: () => void }) => JSX.Element
    optionRender?: (
      option: SelectOption,
      state: { selected: boolean; active: boolean; disabled: boolean },
    ) => JSX.Element
    emptyContent?: JSX.Element
    loadingContent?: JSX.Element
  }>,
) {
  const select = useSelect('SelectContent')
  const inheritedPopover = useContext(PopoverContext)
  const popover = select.parentPopover !== inheritedPopover ? inheritedPopover : undefined
  const menu = () =>
    props.children ?? (
      <SelectList
        {...props.listProps}
        optionRender={props.optionRender ?? props.listProps?.optionRender}
        emptyContent={props.emptyContent ?? props.listProps?.emptyContent}
        loadingContent={props.loadingContent ?? props.listProps?.loadingContent}
      />
    )
  const body = () =>
    props.popupRender ? props.popupRender(menu(), { close: select.controller.close }) : menu()
  const contentClass = () =>
    cn(selectContentClassName, props.class, props.popoverContentProps?.class)
  const contentStyle = () =>
    mergeStyle(
      popover ? 'max-width: var(--floating-available-width);' : undefined,
      props.style,
      props.popoverContentProps?.style,
    )
  return popover ? (
    <PopoverPortal {...props.portalProps}>
      <PopoverContent
        {...props.popoverContentProps}
        role="presentation"
        class={contentClass()}
        style={contentStyle()}
      >
        {body()}
      </PopoverContent>
    </PopoverPortal>
  ) : (
    <div role="presentation" class={contentClass()} style={contentStyle()}>
      {body()}
    </div>
  )
}
export function SelectList(
  props: ParentProps<{
    style?: JSX.CSSProperties | string | undefined
    class?: string
    optionRender?: (
      option: SelectOption,
      state: { selected: boolean; active: boolean; disabled: boolean },
    ) => JSX.Element
    emptyContent?: JSX.Element
    loadingContent?: JSX.Element
  }>,
) {
  const select = useSelect('SelectList')
  const entries = createMemo(() => getSelectVirtualEntries(select.visibleOptions()))
  const optionIndex = createMemo(
    () => new Map(select.visibleOptions().map((option, index) => [option.value, index])),
  )
  const setsize = () => select.visibleOptions().length
  let scrollElement: HTMLDivElement | undefined = undefined
  const virtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
    get count() {
      return entries().length
    },
    getScrollElement: () => scrollElement ?? null,
    getItemKey: (index) => entries()[index]?.key ?? index,
    estimateSize: () => select.virtual()?.itemHeight ?? 32,
    get overscan() {
      return select.virtual()?.overscan ?? 4
    },
    get enabled() {
      return Boolean(select.virtual())
    },
  })
  createEffect(() => {
    const interaction = select.snapshot().interaction
    if (!select.virtual() || interaction !== 'keyboard') return
    const index = findSelectVirtualActiveIndex(entries(), select.snapshot().activeValue)
    if (index < 0) return
    // Keep the keyboard-active option inside the rendered window; `auto` scrolls only when needed.
    virtualizer.scrollToIndex(index, { align: 'auto' })
  })
  onCleanup(() => virtualizer.measureElement(null))
  const render = (option: SelectOption) => (
    <SelectOptionView
      option={option}
      posinset={(optionIndex().get(option.value) ?? 0) + 1}
      setsize={setsize()}
      render={props.optionRender}
    />
  )
  const fallbackOption: SelectOption = { value: '', label: '' }
  const isGroupAt = (index: number) => entries()[index]?.kind === 'group'
  const groupLabelAt = (index: number) => {
    const entry = entries()[index]
    return entry?.kind === 'group' ? entry.label : ''
  }
  const optionAt = (index: number) => {
    const entry = entries()[index]
    return entry?.kind === 'option' ? entry.option : fallbackOption
  }
  const posinsetAt = (index: number) => {
    const entry = entries()[index]
    return entry?.kind === 'option' ? entry.index + 1 : 1
  }
  return (
    <div
      ref={scrollElement}
      id={select.listId}
      role="listbox"
      tabIndex={0}
      aria-activedescendant={
        select.snapshot().activeValue !== undefined
          ? `${select.listId}-${select.snapshot().activeValue}`
          : undefined
      }
      aria-multiselectable={select.multiple() || undefined}
      class={cn(selectListClassName, props.class)}
      style={props.style}
      onKeyDown={(event) => handleSelectKeyDown(select.controller, event)}
    >
      <Show
        when={!select.loading()}
        fallback={<SelectLoading>{props.loadingContent}</SelectLoading>}
      >
        <Show
          when={select.visibleOptions().length}
          fallback={<SelectEmpty>{props.emptyContent}</SelectEmpty>}
        >
          <Show
            when={select.virtual()}
            fallback={
              <For each={groupSelectOptions(select.visibleOptions())}>
                {(group) => (
                  <div role="group" aria-label={group.label}>
                    {group.label && <div class={selectGroupLabelClassName}>{group.label}</div>}
                    <For each={group.options}>{render}</For>
                  </div>
                )}
              </For>
            }
          >
            <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
              <For each={virtualizer.getVirtualItems()}>
                {(virtualItem) => (
                  <div
                    ref={(element) => {
                      queueMicrotask(() => virtualizer.measureElement(element))
                    }}
                    data-index={virtualItem.index}
                    class="absolute inset-x-0 top-0"
                    style={{ transform: `translateY(${virtualItem.start}px)` }}
                  >
                    <Show
                      when={isGroupAt(virtualItem.index)}
                      fallback={
                        <SelectOptionView
                          option={optionAt(virtualItem.index)}
                          posinset={posinsetAt(virtualItem.index)}
                          setsize={setsize()}
                          render={props.optionRender}
                        />
                      }
                    >
                      <div class={selectGroupLabelClassName}>
                        {groupLabelAt(virtualItem.index)}
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </Show>
      </Show>
    </div>
  )
}
function SelectOptionView(props: {
  option: SelectOption
  posinset: number
  setsize: number
  render?:
    | ((
        option: SelectOption,
        state: { selected: boolean; active: boolean; disabled: boolean },
      ) => JSX.Element)
    | undefined
}) {
  const select = useSelect('SelectOption')
  const state = () => ({
    selected: select.snapshot().selectedValues.includes(props.option.value),
    active: select.snapshot().activeValue === props.option.value,
    disabled:
      props.option.disabled === true || select.controller.selection.isDisabled(props.option.value),
  })
  return (
    <div
      id={`${select.listId}-${props.option.value}`}
      role="option"
      aria-selected={state().selected}
      aria-disabled={state().disabled || undefined}
      aria-posinset={props.posinset}
      aria-setsize={props.setsize}
      data-active={state().active || undefined}
      data-selected={state().selected || undefined}
      data-disabled={state().disabled || undefined}
      class={selectOptionClassName}
      onPointerMove={() => select.controller.setActiveValue(props.option.value, 'pointer')}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => !state().disabled && select.controller.selectValue(props.option.value)}
    >
      <span class={selectOptionLabelClassName}>
        {props.render?.(props.option, state()) ?? props.option.label}
      </span>
      <span class={selectOptionIndicatorClassName}>
        <CheckIcon />
      </span>
    </div>
  )
}
export function SelectItem(props: ParentProps<{ item: SelectOption; class?: string }>) {
  const select = useSelect('SelectItem')
  const state = () => ({
    selected: select.snapshot().selectedValues.includes(props.item.value),
    active: select.snapshot().activeValue === props.item.value,
    disabled:
      props.item.disabled === true || select.controller.selection.isDisabled(props.item.value),
  })
  return (
    <div
      role="option"
      aria-selected={state().selected}
      aria-disabled={state().disabled || undefined}
      data-active={state().active || undefined}
      data-selected={state().selected || undefined}
      data-disabled={state().disabled || undefined}
      class={cn(selectOptionClassName, props.class)}
      onPointerMove={() => select.controller.setActiveValue(props.item.value, 'pointer')}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => !state().disabled && select.controller.selectValue(props.item.value)}
    >
      <span class={selectOptionLabelClassName}>{props.children ?? props.item.label}</span>
      <span class={selectOptionIndicatorClassName}>
        <CheckIcon />
      </span>
    </div>
  )
}
export function SelectGroup(props: ParentProps<{ label?: string }>) {
  return (
    <div role="group" aria-label={props.label}>
      {props.children}
    </div>
  )
}
export function SelectLabel(props: ParentProps<{ class?: string }>) {
  return <div class={cn(selectGroupLabelClassName, props.class)}>{props.children}</div>
}
export function SelectSeparator(props: { class?: string }) {
  return <div role="separator" class={cn('my-1 h-px bg-border', props.class)} />
}
function SelectEmpty(props: ParentProps<{ class?: string }>) {
  return <div class={cn(selectEmptyClassName, props.class)}>{props.children ?? 'No options'}</div>
}
function SelectLoading(props: ParentProps<{ class?: string }>) {
  return <div class={cn(selectLoadingClassName, props.class)}>{props.children ?? 'Loading...'}</div>
}
export { useSelect } from './select-context'
export type { SelectFilterOption, SelectOption, SelectVirtualOptions }
