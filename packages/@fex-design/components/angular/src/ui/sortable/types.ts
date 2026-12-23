import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'

export type SortableSemanticPart = 'root' | 'item' | 'handle' | 'overlay' | 'region' | 'regionLabel'

export type SortableClassNames = Partial<Record<SortableSemanticPart, string>>

/** Angular 的样式以 CSS 文本表达，直接绑定到 [style]。 */
export type SortableStyles = Partial<Record<SortableSemanticPart, string>>

/** 多容器区域配置；label 渲染在该区域行之前。 */
export interface SortableRegionConfig {
  containerId: string
  label?: string
}

/** rows 模板上下文：$implicit / items 是当前顺序，和 itemsChange 收到的是同一份。 */
export interface SortableRowsTemplateContext {
  $implicit: SortableItems
  items: SortableItems
}

/** item 模板上下文：$implicit / id 是项 id，index 是位置。 */
export interface SortableItemTemplateContext {
  $implicit: SortableId
  id: SortableId
  index: number
}
