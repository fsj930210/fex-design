import type { SortableControllerOptions } from '@fex-design/core/sortable/create-sortable-controller'
import type { SortableItems } from '@fex-design/core/sortable/types'
import { createSortable } from './create-sortable'

export type UseSortableOptions<TItems extends SortableItems> = SortableControllerOptions<TItems>

type UseSortableInput<TItems extends SortableItems> =
  | UseSortableOptions<TItems>
  | (() => UseSortableOptions<TItems>)

/**
 * Sortable 的绑定层门面（与 React 版同名）：内部直接复用 createSortable。
 * Solid 下推荐传 accessor（`() => ({ items: rows(), ... })`）；直接传对象也接受，
 * 但对象字段只在创建时读取，字段本身是 getter 时才持续响应。
 * 返回值与 createSortable 一致：`snapshot()` / `previewItems()` 是 accessor，
 * 快照字段以只读 getter 暴露，读取即建立响应式依赖；元素 props 与样式仍用
 * `getItemProps` / `getItemStyle` 等绑定方法获取。
 */
export function useSortable<TItems extends SortableItems>(options: UseSortableInput<TItems>) {
  const getOptions =
    typeof options === 'function' ? (options as () => UseSortableOptions<TItems>) : () => options
  const sortable = createSortable<TItems>(getOptions)

  return {
    ...sortable,
    get activeId() {
      return sortable.snapshot().activeId
    },
    get activeContainerId() {
      return sortable.snapshot().activeContainerId
    },
    get overId() {
      return sortable.snapshot().overId
    },
    get overContainerId() {
      return sortable.snapshot().overContainerId
    },
    get dragging() {
      return sortable.snapshot().dragging
    },
    get items() {
      return sortable.snapshot().items
    },
    get dragOffset() {
      return sortable.snapshot().dragOffset
    },
    get activeRect() {
      return sortable.snapshot().activeRect
    },
    get motionVersion() {
      return sortable.snapshot().motionVersion
    },
  }
}
