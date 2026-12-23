import { ChangeDetectionStrategy, Component, computed, signal, TemplateRef, viewChild } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  Table,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/ui/table'
import { MenuItem } from '@fex-design/angular/ui/menu'
import { ColumnMenuHeaderCell } from './_parts/table-header-cells'
import { people, type TablePerson } from './_table-example-utils'

const headers: ReadonlyArray<readonly [string, string]> = [
  ['name', 'Name'],
  ['department', 'Department'],
  ['status', 'Status'],
]

@Component({
  selector: 'column-menu-example',
  standalone: true,
  imports: [Table, MenuItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './column-menu.html',
})
export class ColumnMenuExample {
  protected readonly lastAction = signal('点击表头的按钮打开菜单')
  private readonly copyNameTpl = viewChild<TemplateRef<any>>('copyNameTpl')
  private readonly pinFirstTpl = viewChild<TemplateRef<any>>('pinFirstTpl')
  private readonly strategies = computed<Partial<Record<string, any>>>(() => {
    const copyName = this.copyNameTpl()
    const pinFirst = this.pinFirstTpl()
    return {
      ...(copyName ? { 'copy-name': { key: 'copy-name', template: copyName } } : {}),
      ...(pinFirst ? { pin: { key: 'pin', template: pinFirst } } : {}),
    }
  })

  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(() => {
    const strategies = this.strategies()
    const items = ['pin', 'copy-name', 'visibility']
    return headers.map(([id, label]) => ({
      id,
      accessorKey: id,
      header: ({ column, table }) =>
        flexRenderComponent(ColumnMenuHeaderCell, {
          inputs: { label, column, table, items, strategies },
        }),
    }))
  })

  protected readonly table = useTable(() => ({
    data: people,
    columns: this.columns(),
    getRowId: (row) => row.id,
  }))

  protected copyColumnName(column: any): void {
    this.lastAction.set(`已复制列名：${column.id}`)
  }

  protected pinFirst(column: any): void {
    column.pin('start')
    this.lastAction.set(`已固定「${column.id}」到左侧`)
  }
}
