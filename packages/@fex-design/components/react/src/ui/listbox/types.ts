import type { CSSProperties, ReactNode } from 'react'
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

/** UI 默认数据项；label 是任意 ReactNode，可承载图标、头像或两行说明。 */
export interface ListboxOption {
  value: SelectionValue
  label: ReactNode
  disabled?: boolean | undefined
  group?: string | undefined
  data?: unknown
}

/** 传给内容定制回调的条目状态，语义与 Select 的 optionRender 一致。 */
export interface ListboxOptionState {
  selected: boolean
  disabled: boolean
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

export type ListboxStyles = Partial<Record<ListboxSemanticPart, CSSProperties>>
