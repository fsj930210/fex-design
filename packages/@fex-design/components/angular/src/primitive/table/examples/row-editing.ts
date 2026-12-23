import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import type { PersonStatus } from './_parts/editing'
import { RowActionsCell, RowDepartmentEditor, RowNameEditor, StatusSegments } from './_parts/row-editing'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const departmentOptions = [...new Set(people.map((person) => person.department))].map(
  (department) => ({ value: department, label: department }),
)

const statusOptions: { value: TablePerson['status']; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'invited', label: 'Invited' },
]

const statusLabels = new Map(statusOptions.map((option) => [option.value, option.label]))

@Component({
  selector: 'table-row-editing-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './row-editing.html',
})
export class TableRowEditingExample {
  private readonly rows = signal(people)
  protected readonly draft = signal<TablePerson | null>(null)

  private patchDraft(patch: Partial<TablePerson>): void {
    this.draft.update((draft) => (draft ? { ...draft, ...patch } : draft))
  }

  private save(): void {
    const draft = this.draft()
    if (!draft) return
    this.rows.update((current) => current.map((item) => (item.id === draft.id ? draft : item)))
    this.draft.set(null)
  }

  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row, getValue }) => {
          const draft = this.draft()
          return draft?.id === row.id
            ? flexRenderComponent(RowNameEditor, {
                inputs: {
                  value: draft.name,
                  onChange: (next: string) => this.patchDraft({ name: next }),
                },
              })
            : String(getValue() ?? '')
        },
      },
      {
        accessorKey: 'department',
        header: 'Department',
        cell: ({ row, getValue }) => {
          const draft = this.draft()
          return draft?.id === row.id
            ? flexRenderComponent(RowDepartmentEditor, {
                inputs: {
                  value: draft.department,
                  options: departmentOptions,
                  onChange: (next: string) => this.patchDraft({ department: next }),
                },
              })
            : String(getValue() ?? '')
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        // 编辑态分段控件实测 172px + 左右内边距 24px，198 刚好放下又不浪费。
        size: 198,
        cell: ({ row, getValue }) => {
          const draft = this.draft()
          return draft?.id === row.id
            ? flexRenderComponent(StatusSegments, {
                inputs: {
                  value: draft.status,
                  onChange: (next: PersonStatus) => this.patchDraft({ status: next }),
                },
              })
            : (statusLabels.get(getValue<PersonStatus>()) ?? '')
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        // Save(51) + Cancel(64) + gap(4) + 左右内边距 24px = 143px。
        size: 145,
        cell: ({ row }) => {
          const draft = this.draft()
          return flexRenderComponent(RowActionsCell, {
            inputs: {
              editing: draft?.id === row.id,
              onSave: () => this.save(),
              onCancel: () => this.draft.set(null),
              onEdit: () => this.draft.set({ ...row.original }),
            },
          })
        },
      },
    ],
  )

  protected readonly table = useTable(() => ({
    data: this.rows(),
    columns: this.columns(),
    getRowId: (row: TablePerson) => row.id,
    // 窄容器下 Actions 固定在右侧，编辑按钮始终可见；其余列横向滚动。
    initialState: { columnPinning: { start: [], end: ['actions'] } },
  }))
}
