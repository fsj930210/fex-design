import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import type { TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

const PAGE_SIZE = 8
const TOTAL = 40

function makePage(offset: number): TablePerson[] {
  return Array.from({ length: Math.min(PAGE_SIZE, TOTAL - offset) }, (_, index) => {
    const n = offset + index + 1
    return {
      id: `sl-${n}`,
      name: `Person ${n}`,
      department: ['Engineering', 'Platform', 'Research'][n % 3]!,
      status: (['active', 'paused', 'invited'] as const)[n % 3]!,
      progress: (n * 7) % 100,
    }
  })
}

/** 滚动加载更多：scrollChange 触底追加数据，无分页器。触底阈值/去重/hasMore 都是用户业务。 */
@Component({
  selector: 'table-scroll-load-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './scroll-load.html',
})
export class TableScrollLoadExample {
  protected readonly rows = signal<TablePerson[]>(makePage(0))
  protected readonly loading = signal(false)
  protected readonly hasMore = () => this.rows().length < TOTAL
  private readonly timer = { current: null as ReturnType<typeof setTimeout> | null }

  protected readonly table = useTable(() => ({
    data: this.rows(),
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.timer.current) clearTimeout(this.timer.current)
    })
  }

  protected handleScroll(position: { top: number; left: number; max: number }): void {
    if (position.max - position.top < 40) {
      this.loadMore()
    }
  }

  private loadMore(): void {
    if (this.loading() || !this.hasMore() || this.timer.current) return
    this.loading.set(true)
    this.timer.current = setTimeout(() => {
      this.rows.update((current) => [...current, ...makePage(current.length)])
      this.loading.set(false)
      this.timer.current = null
    }, 400)
  }
}
