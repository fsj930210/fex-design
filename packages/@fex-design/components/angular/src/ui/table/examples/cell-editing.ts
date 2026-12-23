import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import {
  CellEditorHost,
  type EditableField,
  type EditorValue,
} from './_parts/editing'
import { people, type TablePerson } from './_table-example-utils'

const headers: Record<EditableField, string> = {
  name: 'Name',
  status: 'Status',
  progress: 'Progress',
}

const fields: readonly EditableField[] = ['name', 'status', 'progress']

@Component({
  selector: 'cell-editing-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cell-editing.html',
})
export class CellEditingExample {
  private readonly rows = signal(people)
  protected readonly editing = signal<{ id: string; field: EditableField } | null>(null)

  private commit(id: string, field: EditableField, value: EditorValue): void {
    this.rows.update((current) =>
      current.map((row) =>
        row.id === id
          ? ({ ...row, [field]: field === 'progress' ? Number(value) || 0 : value } as TablePerson)
          : row,
      ),
    )
    this.editing.set(null)
  }

  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(() =>
    fields.map((field) => ({
      accessorKey: field,
      header: headers[field],
      cell: ({ row, getValue }) => {
        const editing = this.editing()
        return flexRenderComponent(CellEditorHost, {
          inputs: {
            field,
            value: getValue() as EditorValue,
            editing: editing?.id === row.id && editing.field === field,
            onStart: () => this.editing.set({ id: row.id, field }),
            onCommit: (next: EditorValue) => this.commit(row.id, field, next),
            onCancel: () => this.editing.set(null),
          },
        })
      },
    })),
  )

  protected readonly table = useTable(() => ({
    data: this.rows(),
    columns: this.columns(),
    getRowId: (row) => row.id,
  }))
}
