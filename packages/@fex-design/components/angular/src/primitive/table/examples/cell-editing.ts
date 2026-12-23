import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { CellEditorHost, type EditableField, type EditorValue } from './_parts/editing'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const headers: Record<EditableField, string> = {
  name: 'Name',
  status: 'Status',
  progress: 'Progress',
}

const fields: readonly EditableField[] = ['name', 'status', 'progress']

@Component({
  selector: 'table-cell-editing-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cell-editing.html',
})
export class TableCellEditingExample {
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

  /** 每一列挂一个编辑器；换字段只是换这里的映射。 */
  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(
    () =>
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
    getRowId: (row: TablePerson) => row.id,
  }))
}
