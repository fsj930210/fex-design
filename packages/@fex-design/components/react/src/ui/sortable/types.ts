import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import type { SortableRootProps } from '@fex-design/react/primitive/sortable'
import type { CSSProperties, ReactNode } from 'react'

export type SortableSemanticPart = 'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel'

export type SortableClassNames = Partial<Record<SortableSemanticPart, string>>

export type SortableStyles = Partial<Record<SortableSemanticPart, CSSProperties>>

/** 多容器区域配置；label 渲染在该区域行之前。 */
export interface SortableRegionConfig {
  containerId: string
  label?: string
}

/** 传给 renderItem 的行状态。激活/拖拽状态通过 data-active / data-dragging 表达。 */
export interface SortableItemRenderState {
  index: number
}

export type SortableRenderItem = (id: SortableId, state: SortableItemRenderState) => ReactNode

/** 行区接管时拿到的排序状态：`items` 就是当前顺序，和 onChange 收到的是同一份。 */
export interface SortableRowsRenderState<TItems extends SortableItems> {
  items: TItems
}

/**
 * 行区接管：行不是一张列表时（例如树），把整块行区交给调用方，
 * 由它用 `SortableRegion` / `SortableItem` 拼出区域与行；Sortable 只保留状态与浮层。
 */
export type SortableRenderRows<TItems extends SortableItems> = (
  state: SortableRowsRenderState<TItems>,
) => ReactNode

export interface SortableProps<TItems extends SortableItems> extends Omit<
  SortableRootProps<TItems>,
  'children'
> {
  /** 行内容；缺省直接渲染 id 文本。 */
  renderItem?: SortableRenderItem
  /** 接管行区后不再渲染内置行，`renderItem` 只留给浮层用。 */
  renderRows?: SortableRenderRows<TItems>
  overlay?: boolean
  regions?: SortableRegionConfig[]
  classNames?: SortableClassNames
  styles?: SortableStyles
}
