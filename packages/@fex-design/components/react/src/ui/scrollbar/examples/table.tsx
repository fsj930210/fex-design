import {
  TableRoot,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@fex-design/react/primitive/table'
import { scrollbarColumns, scrollbarRows } from '@fex-design/docs-shared/scrollbar-demo'

/** 完整 Table 自带横纵滚动条；UI Scrollbar 示例展示它与滚动表格的组合关系。 */
export function ScrollbarTableExample() {
  return (
    <div className="w-full max-w-xl">
      <TableRoot scroll={{ x: 900, y: 256 }}>
        <TableHeader>
          <TableRow>
            {scrollbarColumns.map((column) => (
              <TableHead scope="col" key={column}>
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {scrollbarRows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell>{row.customer}</TableCell>
              <TableCell>{row.address}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell>{row.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableRoot>
    </div>
  )
}
