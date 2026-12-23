import { ExampleFrame } from './_table-example-utils'
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from '@fex-design/react/primitive/table'

export function MergedCellsExample() {
  return (
    <ExampleFrame>
      {/* 合并单元格只有靠完整网格才读得出跨行/跨列；顺带演示斑马纹。 */}
      <TableRoot border striped scroll={{ x: 560 }}>
        <TableHeader>
          <TableRow>
            <TableHead rowSpan={2}>Name</TableHead>
            <TableHead colSpan={2}>Contact</TableHead>
            <TableHead rowSpan={2}>Status</TableHead>
          </TableRow>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell rowSpan={2}>Ada Lovelace</TableCell>
            <TableCell ellipsis>ada@example.com</TableCell>
            <TableCell>+44 20 7946 0958</TableCell>
            <TableCell rowSpan={2}>active</TableCell>
          </TableRow>
          <TableRow>
            <TableCell ellipsis>ada@work.example.com</TableCell>
            <TableCell>+44 20 7946 1122</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Grace Hopper</TableCell>
            <TableCell ellipsis>grace@example.com</TableCell>
            <TableCell>+1 202 555 0143</TableCell>
            <TableCell>active</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Alan Turing</TableCell>
            <TableCell ellipsis>alan@example.com</TableCell>
            <TableCell>+44 20 7946 2233</TableCell>
            <TableCell>paused</TableCell>
          </TableRow>
        </TableBody>
      </TableRoot>
    </ExampleFrame>
  )
}
