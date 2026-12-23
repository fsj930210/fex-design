import type { SortableItems } from '@fex-design/core/sortable/types'
import type { Snippet } from 'svelte'

export type SortableSemanticPart = 'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel'

export type SortableClassNames = Partial<Record<SortableSemanticPart, string>>

/** Svelte 的 style 属性是字符串。 */
export type SortableStyles = Partial<Record<SortableSemanticPart, string>>


/** 多容器区域配置；label 渲染在该区域行之前。 */
export interface SortableRegionConfig {
  containerId: string
  label?: string
}

/** renderItem snippet 的作用域：id 与在数据源中的位置。 */
export interface SortableItemRenderProps {
  id: string
  index: number
}

export type SortableRenderItem = Snippet<[SortableItemRenderProps]>

/** rows snippet 的作用域：`items` 就是当前顺序，和 onchange 收到的是同一份。 */
export interface SortableRowsRenderProps {
  items: SortableItems
}

/**
 * 行区接管：行不是一张列表时（例如树），把整块行区交给调用方，
 * 由它用 `SortableRegion` / `SortableItem` 拼出区域与行；Sortable 只保留状态与浮层。
 */
export type SortableRenderRows = Snippet<[SortableRowsRenderProps]>
