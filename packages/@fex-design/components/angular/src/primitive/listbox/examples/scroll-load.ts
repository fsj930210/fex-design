import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import { ListboxRoot, ListboxList, ListboxItemLabel } from '@fex-design/angular/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

interface Option {
  value: number
  label: string
}

const PAGE_SIZE = 20
const TOTAL = 100

function makeOptions(offset: number): Option[] {
  const count = Math.min(PAGE_SIZE, TOTAL - offset)
  return Array.from({ length: count }, (_, index) => ({
    value: offset + index,
    label: `项目 ${offset + index + 1}`,
  }))
}

@Component({
  selector: 'listbox-primitive-scroll-load-example',
  standalone: true,
  imports: [ListboxRoot, ListboxList, ListboxItemLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './scroll-load.html',
})
export class ListboxPrimitiveScrollLoadExample {
  protected readonly total = TOTAL
  protected readonly options = signal<Option[]>(makeOptions(0))
  protected readonly loading = signal(false)
  protected readonly hasMore = computed(() => this.options().length < TOTAL)
  protected readonly groups = computed(() =>
    normalizeListboxOptions(this.options(), { value: 'value', label: 'label' }),
  )

  protected onScroll(event: Event) {
    if (!this.hasMore() || this.loading()) return
    const el = event.currentTarget as HTMLElement
    if (el.scrollTop + el.clientHeight < el.scrollHeight - 40) return
    this.loading.set(true)
    // 模拟请求下一页
    setTimeout(() => {
      this.options.update((prev) => [...prev, ...makeOptions(prev.length)])
      this.loading.set(false)
    }, 400)
  }
}
