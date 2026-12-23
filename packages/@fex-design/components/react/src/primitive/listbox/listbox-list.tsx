import {
  listboxGroupClassName,
  listboxGroupLabelClassName,
  listboxSelectAllClassName,
} from '@fex-design/components-styles/listbox'
import type { ListboxVirtualOptions } from '@fex-design/core/selection/listbox-types'
import {
  findListboxVirtualActiveIndex,
  getListboxVirtualEntries,
} from '@fex-design/core/selection/listbox-virtual-entries'
import type {
  NormalizedListboxGroup,
  NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import { cn } from '@fex-design/utils'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Fragment, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { useCoreStore } from '@fex-design/react/hooks/use-core-store'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/react/primitive/checkbox'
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
  /** 返回 ListboxItem 的内容（label / indicator 由调用方组合 Primitive 部件）。 */
  renderItem: (option: NormalizedListboxOption<TItem>, meta: ListboxItemMeta) => ReactNode
  itemClassName?: string | undefined
  itemStyle?: CSSProperties | undefined
  groupClassName?: string | undefined
  groupStyle?: CSSProperties | undefined
  groupLabelClassName?: string | undefined
  groupLabelStyle?: CSSProperties | undefined
  /** checkable 时是否渲染内置全选行；默认 true。 */
  showSelectAll?: boolean | undefined
  className?: string | undefined
  style?: CSSProperties | undefined
}

export function ListboxList<TItem extends object>({
  groups,
  virtual,
  renderItem,
  itemClassName,
  itemStyle,
  groupClassName,
  groupStyle,
  groupLabelClassName,
  groupLabelStyle,
  showSelectAll = true,
  className,
  style,
}: ListboxListProps<TItem>) {
  const context = useListboxContext('ListboxList')
  const navSnapshot = useCoreStore(context.nav)
  const bulkSnapshot = useCoreStore(context.bulk)
  const scrollRef = useRef<HTMLDivElement>(null)
  const entries = useMemo(() => getListboxVirtualEntries(groups), [groups])
  const optionCount = useMemo(
    () => entries.reduce((count, entry) => count + (entry.kind === 'option' ? 1 : 0), 0),
    [entries],
  )

  useEffect(() => {
    context.nav.setNavItems(
      entries.flatMap((entry) =>
        entry.kind === 'option'
          ? [{ value: entry.option.value, disabled: entry.option.disabled }]
          : [],
      ),
    )
  }, [context.nav, entries])

  const virtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    getItemKey: (index) => entries[index]?.key ?? index,
    estimateSize: () => virtual?.itemHeight ?? 32,
    overscan: virtual?.overscan ?? 4,
    enabled: Boolean(virtual),
  })

  const activeIndex = findListboxVirtualActiveIndex(entries, navSnapshot.activeValue)
  useEffect(() => {
    if (!virtual || navSnapshot.interaction !== 'keyboard' || activeIndex < 0) return
    virtualizer.scrollToIndex(activeIndex, { align: 'auto' })
  }, [activeIndex, navSnapshot.interaction, virtual, virtualizer])

  const renderRow = (option: NormalizedListboxOption<TItem>, posinset: number) => (
    <ListboxItem
      key={`option:${String(option.value)}`}
      value={option.value}
      disabled={option.disabled}
      posinset={posinset}
      setsize={optionCount}
      className={cn(itemClassName)}
      style={itemStyle}
    >
      {renderItem(option, { posinset, setsize: optionCount })}
    </ListboxItem>
  )

  const selectAllVisible = context.checkable && showSelectAll

  const renderSelectAll = () => {
    if (!selectAllVisible) return null
    return (
      <div
        data-slot="listbox-select-all"
        className={cn(listboxSelectAllClassName)}
        onClick={(event) => {
          event.stopPropagation()
          if (!bulkSnapshot.disabled) context.bulk.toggleAll()
        }}
      >
        <CheckboxRoot
          disabled={bulkSnapshot.disabled}
          onClick={(event) => event.stopPropagation()}
        >
          <CheckboxControl
            tabIndex={-1}
            checked={bulkSnapshot.checkState === 'all'}
            indeterminate={bulkSnapshot.checkState === 'some'}
            onChange={(event) => {
              if (!event.defaultPrevented) context.bulk.toggleAll()
            }}
          />
          <CheckboxIndicator />
        </CheckboxRoot>
        <span>全选</span>
      </div>
    )
  }

  return (
    <div
      ref={scrollRef}
      data-slot="listbox-list"
      // 数据驱动列表自身承接条目布局（与 Primitive 直接子元素走 root flex 布局对齐）：
      // 纵向 flex-col gap-2，横向 flex-row flex-wrap，否则 UI 层条目会失去间距且横向失效。
      className={cn(
        'flex min-w-0 flex-col gap-2',
        context.orientation === 'horizontal' && 'flex-1 flex-row flex-wrap',
        virtual && 'max-h-72 overflow-auto',
        className,
      )}
      style={style}
    >
      {renderSelectAll()}
      {virtual ? (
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
                  <div className={cn(listboxGroupLabelClassName, groupLabelClassName)} style={groupLabelStyle}>
                    {entry.label as ReactNode}
                  </div>
                ) : (
                  renderRow(entry.option, entry.index + 1)
                )}
              </div>
            )
          })}
        </div>
      ) : (
        groups.map((group, groupIndex) => {
          const items = group.options.map((option, index) =>
            renderRow(option, optionIndexAt(groups, groupIndex, index)),
          )
          if (group.label === undefined) return <Fragment key={groupIndex}>{items}</Fragment>
          return (
            <ListboxGroup
              key={groupIndex}
              className={cn(listboxGroupClassName, groupClassName)}
              style={groupStyle}
            >
              <ListboxGroupLabel
                className={cn(listboxGroupLabelClassName, groupLabelClassName)}
                style={groupLabelStyle}
              >
                {group.label as ReactNode}
              </ListboxGroupLabel>
              {items}
            </ListboxGroup>
          )
        })
      )}
    </div>
  )
}

function optionIndexAt<TItem>(
  groups: readonly NormalizedListboxGroup<TItem>[],
  groupIndex: number,
  itemIndex: number,
) {
  let index = 0
  for (let g = 0; g < groupIndex; g += 1) index += groups[g]?.options.length ?? 0
  return index + itemIndex + 1
}
