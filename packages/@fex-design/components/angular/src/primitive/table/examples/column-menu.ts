import { ChangeDetectionStrategy, Component, computed, signal, TemplateRef, viewChild } from '@angular/core'
import {
  defaultTableFeatures,
  flexRenderComponent,
  useTable,
  type ColumnDef,
  type TableColumnMenuAction,
} from '@fex-design/angular/primitive/table'
import { ColumnMenuHeaderCell } from './_parts/table-header-cells'
import { people, type TablePerson } from './_table-data-core'
import { TableExampleRender } from './_parts/table-render'

const headers: ReadonlyArray<readonly [string, string]> = [
  ['name', 'Name'],
  ['department', 'Department'],
  ['status', 'Status'],
]

@Component({
  selector: 'table-column-menu-example',
  standalone: true,
  imports: [TableExampleRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './column-menu.html',
})
export class TableColumnMenuExample {
  protected readonly lastAction = signal('点击表头的按钮打开菜单')
  private readonly copyNameTpl = viewChild<TemplateRef<any>>('copyNameTpl')
  private readonly pinFirstTpl = viewChild<TemplateRef<any>>('pinFirstTpl')
  /**
   * 自定义菜单项 = 一条策略。新增功能只加这一条，内容组件分发逻辑零改动。
   * 这里注册一条 "复制列名" 策略，并用 strategies 覆盖内置的 sort 项。
   */
  private readonly strategies = computed<
    Partial<Record<string, TableColumnMenuAction<any, any>>>
  >(() => {
    const copyName = this.copyNameTpl()
    const pinFirst = this.pinFirstTpl()
    return {
      ...(copyName ? { 'copy-name': { key: 'copy-name', template: copyName } } : {}),
      ...(pinFirst ? { pin: { key: 'pin', template: pinFirst } } : {}),
    }
  })

  private readonly columns = computed<ColumnDef<typeof defaultTableFeatures, TablePerson>[]>(
    () => {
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
    },
  )

  protected readonly table = useTable(() => ({
    data: people,
    columns: this.columns(),
    getRowId: (row: TablePerson) => row.id,
  }))

  protected copyColumnName(column: any): void {
    this.lastAction.set(`已复制列名：${column.id}`)
  }

  protected pinFirst(column: any): void {
    column.pin('start')
    this.lastAction.set(`已固定「${column.id}」到左侧`)
  }
}
