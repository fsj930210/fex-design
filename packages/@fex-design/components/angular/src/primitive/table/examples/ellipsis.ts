import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { ticketData, type Ticket } from './_table-data-scroll'
import { TableExampleRender } from './_parts/table-render'

const columns: ColumnDef<typeof defaultTableFeatures, Ticket>[] = [
  // 省略需要确定的列宽：`table-fixed` 下宽度来自 `TableColGroup`，所以每列都声明 `size`。
  { accessorKey: 'id', header: 'Key', size: 90 },
  // 表头文字太长时同样省略（antd 的 `ellipsis` 只管单元格，这里表头也能开）。
  {
    accessorKey: 'title',
    header: 'Title (a long header is truncated as well)',
    size: 240,
    meta: { ellipsis: true },
  },
  { accessorKey: 'assignee', header: 'Assignee', size: 150 },
  { accessorKey: 'summary', header: 'Summary', size: 280, meta: { ellipsis: true } },
  // `{ title: false }`：只截断，不塞 `title`——完整值改由调用方用 Tooltip 之类的部件给。
  {
    accessorKey: 'tags',
    header: 'Tags (no title)',
    size: 110,
    meta: { ellipsis: { title: false } },
  },
]

@Component({
  selector: 'table-ellipsis-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ellipsis.html',
})
export class TableEllipsisExample {
  protected readonly table = useTable(() => ({
    data: ticketData,
    columns,
    getRowId: (row: Ticket) => row.id,
  }))
}
