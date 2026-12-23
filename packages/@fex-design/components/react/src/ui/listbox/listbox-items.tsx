import {
  normalizeListboxOptions,
  type ListboxFieldNames,
  type ListboxGroupInput,
  type NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import type { ListboxVirtualOptions } from '@fex-design/core/selection/listbox-types'
import { cn } from '@fex-design/utils'
import { useMemo, type ReactNode } from 'react'
import { CheckIcon } from '@fex-design/react/icons/check'
import {
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  type ListboxItemMeta,
  useListboxContext,
} from '@fex-design/react/primitive/listbox'
import type { ListboxClassNames, ListboxOptionState, ListboxStyles } from './types'

export interface ListboxItemsProps<TItem extends object> {
  options: readonly (TItem | ListboxGroupInput<TItem>)[]
  fieldNames: ListboxFieldNames<TItem>
  virtual?: ListboxVirtualOptions | undefined
  /** checkable 时是否渲染内置全选行；默认 true。 */
  showSelectAll?: boolean | undefined
  classNames?: ListboxClassNames | undefined
  styles?: ListboxStyles | undefined
  labelRender?: ((item: TItem, state: ListboxOptionState) => ReactNode) | undefined
  indicator?:
    | boolean
    | { render: (item: TItem, state: ListboxOptionState) => ReactNode }
    | undefined
}

type ItemConfig<TItem extends object> = Pick<
  ListboxItemsProps<TItem>,
  'classNames' | 'styles' | 'labelRender' | 'indicator'
>

function itemContent<TItem extends object>(
  option: NormalizedListboxOption<TItem>,
  _meta: ListboxItemMeta,
  config: ItemConfig<TItem>,
  state: ListboxOptionState,
  contextDisabled: boolean,
  checkable: boolean,
) {
  const { classNames, styles, labelRender, indicator } = config
  const labelNode = labelRender ? labelRender(option.data, state) : (option.label as ReactNode)
  const indicatorNode =
    indicator && typeof indicator === 'object'
      ? indicator.render(option.data, state)
      : <CheckIcon />
  const indicatorPart = indicator !== false ? (
    <ListboxItemIndicator
      className={cn(classNames?.itemIndicator)}
      style={styles?.itemIndicator}
    >
      {indicatorNode}
    </ListboxItemIndicator>
  ) : null
  const labelPart = (
    <ListboxItemLabel className={cn(classNames?.itemLabel)} style={styles?.itemLabel}>
      {labelNode}
    </ListboxItemLabel>
  )

  // 勾选模式下 checkbox 在前（与全选行一致），普通选中模式对勾标记在行尾。
  return checkable ? (
    <>
      {indicatorPart}
      {labelPart}
    </>
  ) : (
    <>
      {labelPart}
      {indicatorPart}
    </>
  )
}

export function ListboxItems<TItem extends object>({
  options,
  fieldNames,
  virtual,
  showSelectAll,
  ...config
}: ListboxItemsProps<TItem>) {
  const groups = useMemo(() => normalizeListboxOptions(options, fieldNames), [options, fieldNames])
  const context = useListboxContext('Listbox')

  const renderItem = (option: NormalizedListboxOption<TItem>, meta: ListboxItemMeta) => {
    const state: ListboxOptionState = {
      selected: context.getSnapshot().values.includes(option.value),
      disabled: option.disabled || context.disabled,
    }
    return itemContent(option, meta, config, state, context.disabled, context.checkable)
  }

  return (
    <ListboxList
      groups={groups}
      virtual={virtual}
      showSelectAll={showSelectAll}
      renderItem={renderItem}
      itemClassName={cn(config.classNames?.item)}
      itemStyle={config.styles?.item}
      groupClassName={cn(config.classNames?.group)}
      groupStyle={config.styles?.group}
      groupLabelClassName={cn(config.classNames?.groupLabel)}
      groupLabelStyle={config.styles?.groupLabel}
    />
  )
}
