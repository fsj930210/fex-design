import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from '@fex-design/angular/primitive/table'

@Component({
  selector: 'table-merged-cells-example',
  standalone: true,
  imports: [TableRoot, TableHeader, TableBody, TableRow, TableHead, TableCell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './merged-cells.html',
})
export class TableMergedCellsExample {}
