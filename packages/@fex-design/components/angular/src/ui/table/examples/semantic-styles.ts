import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  Table,
  useTable,
  type ColumnDef,
  type TableClassNames,
  type TableStyles,
} from '@fex-design/angular/ui/table'
import { people, type TablePerson } from './_table-example-utils'

const columns: ColumnDef<typeof defaultTableFeatures, TablePerson>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'department', header: 'Department' },
  { accessorKey: 'status', header: 'Status' },
  {
    accessorKey: 'progress',
    header: 'Progress',
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]

// classNames 按语义部件挂类名，styles 按同一组部件挂原生样式；两者与 border/striped 等外观开关叠加。
const classNames: TableClassNames = {
  container: 'rounded-xl border border-violet-200 overflow-hidden',
  head: 'text-violet-800',
  headerRow: 'bg-violet-50',
  row: 'even:bg-violet-50/50',
  cell: 'font-medium',
}

const styles: TableStyles = {
  table: { letterSpacing: '0.01em' },
  head: { color: '#6d28d9' },
  row: { transition: 'background-color 120ms ease' },
}

@Component({
  selector: 'semantic-styles-example',
  standalone: true,
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './semantic-styles.html',
})
export class SemanticStylesExample {
  protected readonly classNames = classNames
  protected readonly styles = styles
  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row) => row.id,
  }))
}
