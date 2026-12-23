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
import { groupSelectOptions } from '@fex-design/core/select/filter-options'
import { handleSelectKeyDown } from '@fex-design/core/select/keyboard'
import {
  findSelectVirtualActiveIndex,
  getSelectVirtualEntries,
} from '@fex-design/core/select/virtual-entries'
import type { SelectOption } from '@fex-design/core/select/types'
import { cn } from '@fex-design/utils'
import { useVirtualizer } from '@tanstack/react-virtual'
import { type ComponentProps, type ReactNode, use, useEffect, useMemo, useRef } from 'react'
import { PopoverContent, PopoverPortal } from '@fex-design/react/primitive/popover'
import { PopoverContext } from '../popover/popover-context'
import { CheckIcon } from '@fex-design/react/icons/check'
import { useSelect, useSelectOption } from './use-select'

export interface SelectContentProps extends ComponentProps<'div'> {
  popoverContentProps?: Omit<ComponentProps<typeof PopoverContent>, 'children'> | undefined
  portalProps?: Omit<ComponentProps<typeof PopoverPortal>, 'children'> | undefined
  listProps?: Omit<SelectListProps, 'children'> | undefined
  popupRender?: (menu: ReactNode, context: { close: () => void }) => ReactNode
  emptyContent?: ReactNode
  loadingContent?: ReactNode
  optionRender?: (
    option: SelectOption,
    state: { selected: boolean; active: boolean; disabled: boolean },
  ) => ReactNode
}

export function SelectContent({
  popoverContentProps,
  portalProps,
  listProps,
  className,
  children,
  popupRender,
  emptyContent,
  loadingContent,
  optionRender,
  ...props
}: SelectContentProps) {
  const select = useSelect()
  const inheritedPopover = use(PopoverContext)
  const popover = select.parentPopover !== inheritedPopover ? inheritedPopover : null
  const menu = (
    <SelectList
      {...listProps}
      emptyContent={emptyContent ?? listProps?.emptyContent}
      loadingContent={loadingContent ?? listProps?.loadingContent}
      optionRender={optionRender ?? listProps?.optionRender}
    >
      {children}
    </SelectList>
  )
  const body = popupRender ? popupRender(menu, { close: select.controller.close }) : menu
  if (!popover)
    return (
      <div
        {...props}
        role="presentation"
        className={cn(selectContentClassName, className, popoverContentProps?.className)}
        style={{ ...props.style, ...popoverContentProps?.style }}
      >
        {body}
      </div>
    )
  return (
    <PopoverPortal {...portalProps}>
      <PopoverContent
        {...props}
        {...popoverContentProps}
        role="presentation"
        className={cn(selectContentClassName, className, popoverContentProps?.className)}
        style={{ ...props.style, ...popoverContentProps?.style }}
      >
        {body}
      </PopoverContent>
    </PopoverPortal>
  )
}

export interface SelectListProps extends Omit<ComponentProps<'div'>, 'children'> {
  children?: ReactNode
  emptyContent?: ReactNode
  loadingContent?: ReactNode
  optionRender?: SelectContentProps['optionRender']
}

function AutomaticItem({
  option,
  optionRender,
  posinset,
  setsize,
}: {
  option: SelectOption
  optionRender?: SelectContentProps['optionRender']
  posinset: number
  setsize: number
}) {
  const state = useSelectOption(option.value)
  return (
    <SelectItem value={option.value} aria-posinset={posinset} aria-setsize={setsize}>
      {optionRender ? optionRender(option, state) : option.label}
    </SelectItem>
  )
}

export function SelectList({
  children,
  className,
  emptyContent = 'No options',
  loadingContent = 'Loading…',
  optionRender,
  onScroll,
  onKeyDown,
  tabIndex,
  ...props
}: SelectListProps) {
  const select = useSelect()
  const scrollElementRef = useRef<HTMLDivElement>(null)
  const entries = useMemo(
    () => getSelectVirtualEntries(select.visibleOptions),
    [select.visibleOptions],
  )
  const optionIndex = useMemo(
    () => new Map(select.visibleOptions.map((option, index) => [option.value, index])),
    [select.visibleOptions],
  )
  const virtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollElementRef.current,
    getItemKey: (index) => entries[index]?.key ?? index,
    estimateSize: () => select.virtual?.itemHeight ?? 32,
    overscan: select.virtual?.overscan ?? 4,
    enabled: Boolean(select.virtual),
  })
  const activeEntryIndex = findSelectVirtualActiveIndex(entries, select.snapshot.activeValue)
  const followKeyboard = select.snapshot.interaction === 'keyboard'
  useEffect(() => {
    if (!select.virtual || !followKeyboard || activeEntryIndex < 0) return
    // Keep the keyboard-active option inside the rendered window; `auto` scrolls only when needed.
    virtualizer.scrollToIndex(activeEntryIndex, { align: 'auto' })
  }, [activeEntryIndex, followKeyboard, select.virtual, virtualizer])
  const groups = groupSelectOptions(select.visibleOptions)
  const setsize = select.visibleOptions.length
  let content = children
  if (content == null) {
    if (select.loading) content = <div className={selectLoadingClassName}>{loadingContent}</div>
    else if (!select.visibleOptions.length)
      content = <div className={selectEmptyClassName}>{emptyContent}</div>
    else if (select.virtual)
      content = (
        <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const entry = entries[virtualItem.index]
            if (!entry) return null
            return (
              <div
                key={virtualItem.key}
                ref={virtualizer.measureElement}
                data-index={virtualItem.index}
                className="absolute inset-x-0 top-0"
                style={{ transform: `translateY(${virtualItem.start}px)` }}
              >
                {entry.kind === 'group' ? (
                  <div className={selectGroupLabelClassName}>{entry.label}</div>
                ) : (
                  <AutomaticItem
                    option={entry.option}
                    optionRender={optionRender}
                    posinset={entry.index + 1}
                    setsize={setsize}
                  />
                )}
              </div>
            )
          })}
        </div>
      )
    else
      content = groups.map((group) => (
        <SelectGroup key={group.label ?? 'ungrouped'} label={group.label}>
          {group.options.map((option) => (
            <AutomaticItem
              key={option.value}
              option={option}
              optionRender={optionRender}
              posinset={(optionIndex.get(option.value) ?? 0) + 1}
              setsize={setsize}
            />
          ))}
        </SelectGroup>
      ))
  }
  return (
    <div
      {...props}
      ref={scrollElementRef}
      id={select.listId}
      role="listbox"
      tabIndex={tabIndex ?? 0}
      aria-activedescendant={
        select.snapshot.activeValue !== undefined
          ? `${select.listId}-${select.snapshot.activeValue}`
          : undefined
      }
      aria-multiselectable={select.multiple || undefined}
      className={cn(selectListClassName, className)}
      onScroll={(event) => {
        onScroll?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        handleSelectKeyDown(select.controller, event)
      }}
    >
      {content}
    </div>
  )
}

export function SelectItem({
  value,
  className,
  children,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  value: SelectOption['value']
  children?: ReactNode
}) {
  const select = useSelect()
  const option = select.options.find((item) => item.value === value) ?? {
    value,
    label: String(value),
  }
  const state = useSelectOption(value)
  return (
    <div
      {...props}
      id={`${select.listId}-${value}`}
      role="option"
      aria-selected={state.selected}
      aria-disabled={state.disabled || undefined}
      data-active={state.active ? 'true' : undefined}
      data-selected={state.selected ? 'true' : undefined}
      data-disabled={state.disabled ? 'true' : undefined}
      className={cn(selectOptionClassName, className)}
      onPointerMove={state.activate}
      onClick={(event) => {
        event.stopPropagation()
        state.select()
      }}
    >
      <span className={selectOptionLabelClassName}>{children ?? option.label}</span>
      <span aria-hidden="true" className={selectOptionIndicatorClassName}>
        <CheckIcon />
      </span>
    </div>
  )
}

export function SelectGroup({
  label,
  children,
}: {
  label?: string | undefined
  children?: ReactNode
}) {
  return (
    <div role="group" aria-label={label}>
      {label && <div className={selectGroupLabelClassName}>{label}</div>}
      {children}
    </div>
  )
}
export function SelectLabel({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cn(selectGroupLabelClassName, className)} />
}

export function SelectSeparator({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} role="separator" className={cn('my-1 h-px bg-border', className)} />
}
