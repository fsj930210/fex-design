import {
  TableRoot,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@fex-design/react/primitive/table'
import { scrollbarColumns, scrollbarRows } from '@fex-design/docs-shared/scrollbar-demo'

/**
 * 完整 Table 本身就是滚动条的实践：TableRoot 内置 ScrollbarRoot 和两个方向的 Bar，
 * 并通过 useTableHeaderOffset 把纵向滑块起点让开吸顶表头。`scroll.x` 让表格超出容器
 * 宽度、`scroll.y` 限制高度，于是横向和纵向滚动条都会出现。
 */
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
