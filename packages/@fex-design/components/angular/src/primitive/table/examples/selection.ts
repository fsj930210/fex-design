import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
  type RowSelectionState,
} from '@fex-design/angular/primitive/table'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/primitive/radio'
import { selectionData, type SelectionPerson } from './_table-data-people'
import { TableExampleRender } from './_parts/table-render'

type SelectionType = 'checkbox' | 'radio'

/** TanStack 的 OnChangeFn 更新器可能是函数；本地等价实现，示例不依赖 tanstack 值导入。 */
function functionalUpdate<T>(updater: T | ((old: T) => T), current: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater
}

@Component({
  selector: 'table-selection-example',
  standalone: true,
  imports: [TableExampleRender, CheckboxRoot, CheckboxControl, CheckboxIndicator, Radio, RadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './selection.html',
})
export class TableSelectionExample {
  protected readonly type = signal<SelectionType>('checkbox')
  protected readonly hideSelectAll = signal(false)
  protected readonly rowSelection = signal<RowSelectionState>({})
  protected readonly selectedLabel = computed(
    () => Object.keys(this.rowSelection()).join(', ') || 'none',
  )

  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, SelectionPerson>[]>(
    () => [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'status', header: 'Status' },
    ],
  )

  protected readonly table = useTable(() => ({
    data: selectionData,
    columns: this.columns(),
    getRowId: (row: SelectionPerson) => row.id,
    // 选择列由 rowSelection 组直接配置并自动插入；逐行禁选与提示文案走 getCheckboxProps。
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
      onRowSelectionChange: (
        updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState),
      ) => this.rowSelection.update((previous) => functionalUpdate(updater, previous)),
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
