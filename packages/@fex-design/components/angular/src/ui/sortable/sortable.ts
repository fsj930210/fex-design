import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  forwardRef,
  input,
  TemplateRef,
} from '@angular/core'
import { sortableClassName } from '@fex-design/components-styles/sortable'
import {
  SORTABLE_CONTEXT,
  SortableRoot as PrimitiveSortable,
  SortableItem,
  SortableOverlay,
  SortableRegion,
} from '@fex-design/angular/primitive/sortable'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { createHostStyle } from '@fex-design/angular/signals/host-style'
import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import { cn } from '@fex-design/utils'
import type {
  SortableClassNames,
  SortableItemTemplateContext,
  SortableRegionConfig,
  SortableStyles,
} from './types'

/**
 * UI SortableRoot：宿主即 sortable 根，不额外构造 DOM 层。
 * 行内容由 `#item` 模板提供（上下文 `{ $implicit, id, index }`），省略模板时渲染 id 文本。
 */
@Component({
  selector: 'div[sortable]',
  standalone: true,
  imports: [NgTemplateOutlet, SortableItem, SortableRegion, SortableOverlay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: PrimitiveSortable, useExisting: forwardRef(() => SortableRoot) },
    { provide: SORTABLE_CONTEXT, useExisting: forwardRef(() => SortableRoot) },
  ],
  host: {
    '[class]': 'hostClassName()',
    '[attr.style]': 'hostStyle()',
  },
  templateUrl: './sortable.html',
})
export class SortableRoot<
  TItems extends SortableItems = SortableItems,
> extends PrimitiveSortable<TItems> {
  readonly overlay = input(true)
  readonly regions = input<SortableRegionConfig[]>()
  readonly classNames = input<SortableClassNames>({})
  readonly styles = input<SortableStyles>({})

  readonly itemTemplate = contentChild<TemplateRef<SortableItemTemplateContext>>('item')
  /** 行区接管：给了 `#rows` 模板就不再渲染内置行，区域与行由模板自己用 `[sortableItem]` 拼。 */
  readonly rowsTemplate = contentChild('rows', { read: TemplateRef })

  private readonly nativeStyle = createHostStyle()

  protected override readonly hostClassName = createHostClassName(
    () => cn(sortableClassName, this.classNames().root),
    () => this.class(),
  )

  protected readonly hostStyle = computed(() => {
    const part = this.styles().root
    if (!part) return this.nativeStyle() || null
    const user = this.nativeStyle()
    return user ? `${user};${part}` : part
  })

  protected readonly isFlat = computed(() => Array.isArray(this.items()))
  protected readonly flatItems = computed(() => {
    const value = this.previewItems() as SortableItems
    return Array.isArray(value) ? value : []
  })

  protected readonly resolvedRegions = computed<SortableRegionConfig[]>(() => {
    const regions = this.regions()
    if (regions) return regions

    const value = this.previewItems() as SortableItems
    if (Array.isArray(value)) return []
    return Object.keys(value).map((containerId) => ({ containerId }))
  })

  protected readonly activeId = computed(() => this.snapshot().activeId)

  protected readonly activeIndex = computed(() => {
    const id = this.activeId()
    if (!id) return 0

    const value = this.previewItems() as SortableItems
    if (Array.isArray(value)) return value.indexOf(id)
    for (const list of Object.values(value)) {
      const index = list.indexOf(id)
      if (index >= 0) return index
    }
    return 0
  })

  protected regionItems(containerId: string): SortableId[] {
    return this.previewItemsOf(containerId)
  }
}
