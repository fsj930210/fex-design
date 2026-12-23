import {
  normalizeListboxOptions,
  type ListboxFieldNames,
  type ListboxGroupInput,
  type NormalizedListboxOption,
} from '@fex-design/core/selection/normalize-options'
import type { ListboxVirtualOptions } from '@fex-design/core/selection/listbox-types'
import { cn } from '@fex-design/utils'
import { createMemo, type JSX, splitProps } from 'solid-js'
import { CheckIcon } from '@fex-design/solid/icons/check'
import {
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  useListboxContext,
  type ListboxItemMeta,
} from '@fex-design/solid/primitive/listbox'
import type { ListboxClassNames, ListboxOptionState, ListboxStyles } from './types'

export interface ListboxItemsProps<TItem extends object> {
  options: readonly (TItem | ListboxGroupInput<TItem>)[]
  fieldNames: ListboxFieldNames<TItem>
  virtual?: ListboxVirtualOptions | undefined
  /** checkable 时是否渲染内置全选行；默认 true。 */
  showSelectAll?: boolean | undefined
  classNames?: ListboxClassNames | undefined
  styles?: ListboxStyles | undefined
  labelRender?: ((item: TItem, state: ListboxOptionState) => JSX.Element) | undefined
  indicator?:
    | boolean
    | { render: (item: TItem, state: ListboxOptionState) => JSX.Element }
    | undefined
}

type ItemConfig<TItem extends object> = Pick<
  ListboxItemsProps<TItem>,
  'classNames' | 'styles' | 'labelRender' | 'indicator'
>

function itemContent<TItem extends object>(
  option: NormalizedListboxOption<TItem>,
  config: ItemConfig<TItem>,
  state: ListboxOptionState,
  checkable: boolean,
) {
  const { classNames, styles, labelRender, indicator } = config
  const labelNode = labelRender ? labelRender(option.data, state) : (option.label as JSX.Element)
  const indicatorNode =
    indicator && typeof indicator === 'object' ? indicator.render(option.data, state) : <CheckIcon />
  const indicatorPart = indicator !== false ? (
    <ListboxItemIndicator class={cn(classNames?.itemIndicator)} style={styles?.itemIndicator}>
      {indicatorNode}
    </ListboxItemIndicator>
  ) : null
  const labelPart = (
    <ListboxItemLabel class={cn(classNames?.itemLabel)} style={styles?.itemLabel}>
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

export function ListboxItems<TItem extends object>(props: ListboxItemsProps<TItem>) {
  const [local] = splitProps(props, ['options', 'fieldNames'])
  const groups = createMemo(() => normalizeListboxOptions(local.options, local.fieldNames))
  const context = useListboxContext('Listbox')

  const renderItem = (option: NormalizedListboxOption<TItem>, _meta: ListboxItemMeta) => {
    const state: ListboxOptionState = {
      selected: context.getSnapshot().values.includes(option.value),
      disabled: option.disabled || context.disabled,
    }
    return itemContent(option, props, state, context.checkable)
  }

  return (
    <ListboxList
      groups={groups()}
      virtual={props.virtual}
      showSelectAll={props.showSelectAll}
      renderItem={renderItem}
      itemClass={cn(props.classNames?.item)}
      itemStyle={props.styles?.item}
      groupClass={cn(props.classNames?.group)}
      groupStyle={props.styles?.group}
      groupLabelClass={cn(props.classNames?.groupLabel)}
      groupLabelStyle={props.styles?.groupLabel}
    />
  )
}
