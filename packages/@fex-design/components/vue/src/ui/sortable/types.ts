import type { SortableItems } from '@fex-design/core/sortable/types'
import type { StyleValue } from 'vue'

export type SortableSemanticPart = 'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel'

export type SortableClassNames = Partial<Record<SortableSemanticPart, string>>

export type SortableStyles = Partial<Record<SortableSemanticPart, StyleValue>>


/** 多容器区域配置；label 渲染在该区域行之前。 */
export interface SortableRegionConfig {
  containerId: string
  label?: string
}

/** item 插槽的作用域：id 与在数据源中的位置。 */
export interface SortableItemSlotProps {
  id: string
  index: number
}

/** rows 插槽的作用域：`items` 就是当前顺序，和 change 事件收到的是同一份。 */
export interface SortableRowsSlotProps {
  items: SortableItems
}
