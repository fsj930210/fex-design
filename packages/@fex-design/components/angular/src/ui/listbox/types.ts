import type { SelectionValue } from '@fex-design/core/selection/types'

export type {
  ListboxChangeMeta,
  ListboxCheckState,
  ListboxOrientation,
  ListboxVirtualOptions,
} from '@fex-design/core/selection/listbox-types'
export type {
  ListboxFieldNames,
  ListboxGroupInput,
} from '@fex-design/core/selection/normalize-options'
export type { SelectionValue } from '@fex-design/core/selection/types'

/**
 * UI 默认数据项；label 是任意节点，复杂内容通过模板定制段承接。
 */
export interface ListboxOption {
  value: SelectionValue
  label: unknown
  disabled?: boolean
  group?: string
  data?: unknown
}

/** 传给内容定制模板的条目状态，语义与 Select 的 optionRender 一致。 */
export interface ListboxOptionState {
  selected: boolean
  disabled: boolean
}

/**
 * 模板上下文：item 与 $implicit 是原始数据项（保留调用方自己的字段形状），
 * option 是归一化后的条目（value / label / disabled / data）。
 */
export interface ListboxTemplateContext<TItem = unknown> {
  $implicit: TItem
  item: TItem
  option: ListboxOption
  state: ListboxOptionState
}

/**
 * 语义部件名，与实际渲染的 Primitive 部件一一对应。
 */
export type ListboxSemanticPart =
  | 'root'
  | 'group'
  | 'groupLabel'
  | 'item'
  | 'itemLabel'
  | 'itemIndicator'

export type ListboxClassNames = Partial<Record<ListboxSemanticPart, string>>

export type ListboxStyles = Partial<Record<ListboxSemanticPart, string>>
