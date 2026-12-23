import { ChangeDetectionStrategy, Component, computed, signal, type OnDestroy } from '@angular/core'
import { defaultTableFeatures, Table, useTable, type ColumnDef, type TableScrollPosition } from '@fex-design/angular/ui/table'
import type { TablePerson } from './_table-example-utils'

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

@Component({
  selector: 'scroll-load-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './scroll-load.html',
})
export class ScrollLoadExample implements OnDestroy {
  protected readonly total = TOTAL
  protected readonly rows = signal<TablePerson[]>(makePage(0))
  protected readonly loading = signal(false)
  protected readonly hasMore = computed(() => this.rows().length < TOTAL)
  private timer: ReturnType<typeof setTimeout> | null = null

  protected readonly table = useTable(() => ({
    data: this.rows(),
    columns,
    getRowId: (row: TablePerson) => row.id,
  }))

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer)
  }

  protected handleScroll(position: TableScrollPosition): void {
    if (position.max - position.top < 40) this.loadMore()
  }

  private loadMore(): void {
    if (this.loading() || !this.hasMore() || this.timer) return
    this.loading.set(true)
    this.timer = setTimeout(() => {
      this.rows.update((current) => [...current, ...makePage(current.length)])
      this.loading.set(false)
      this.timer = null
    }, 400)
  }
}
