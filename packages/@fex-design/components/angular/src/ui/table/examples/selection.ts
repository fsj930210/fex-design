import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
  type RowSelectionState,
} from '@fex-design/angular/ui/table'
import { Checkbox } from '@fex-design/angular/ui/checkbox'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/ui/radio'
import { selectionData, type SelectionPerson } from './_table-example-utils'

type SelectionType = 'checkbox' | 'radio'

const dataColumns: ColumnDef<typeof defaultTableFeatures, SelectionPerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
]

/** TanStack 的 OnChangeFn 更新器可能是函数；本地等价实现，示例不依赖 tanstack 值导入。 */
function functionalUpdate<T>(updater: T | ((old: T) => T), current: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater
}

@Component({
  selector: 'selection-example',
  standalone: true,
  imports: [Table, Checkbox, Radio, RadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './selection.html',
})
export class SelectionExample {
  protected readonly type = signal<SelectionType>('checkbox')
  protected readonly hideSelectAll = signal(false)
  protected readonly rowSelection = signal<RowSelectionState>({})
  protected readonly selectedLabel = computed(
    () => Object.keys(this.rowSelection()).join(', ') || 'none',
  )

  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, SelectionPerson>[]>(
    () => [...dataColumns],
  )

  protected readonly table = useTable(() => ({
    data: selectionData,
    columns: this.columns(),
    getRowId: (row: SelectionPerson) => row.id,
    // 选择列由 rowSelection 组直接配置并自动插入；受控 state 与可选行照旧走 TanStack 原生选项。
    rowSelection: {
      type: this.type(),
      align: 'center',
      hideSelectAll: this.hideSelectAll(),
      getCheckboxProps: (row) => {
        const person = selectionData.find((item) => item.id === row.id)
        return person?.disabled
          ? { title: '该行由系统锁定，不可选择', label: `Select row ${person.name} (locked)` }
          : undefined
      },
      enableRowSelection: (row) => !row.original.disabled,
      enableMultiRowSelection: this.type() === 'checkbox',
      state: this.rowSelection(),
      onRowSelectionChange: (updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState)) =>
        this.rowSelection.update((previous) => functionalUpdate(updater, previous)),
    },
  }))

  protected setType(value: RadioValue): void {
    if (value !== 'checkbox' && value !== 'radio') return
    this.type.set(value)
    this.rowSelection.set({})
  }

  protected setHideSelectAll(event: Event): void {
    this.hideSelectAll.set((event.target as HTMLInputElement).checked)
  }
}
