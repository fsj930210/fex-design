import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import {
  useSortable,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { BlockDragOverlay } from './_parts/sortable-overlays'
import { TableSortableHost, sortableMotionStyle } from './_parts/table-sortable'
import { TableExampleRender, type TableRenderAttrs } from './_parts/table-render'
import {
  expandBlockOrder,
  findBlockId,
  getColumnBlocks,
  reflowBlockOrder,
} from './_table-group-dnd'
import { groupDndData, type DndPerson } from './_table-data-people'

// Identity / Metrics 是包含两个叶列的分组；Status / Email 是独立列。
const columns: ColumnDef<typeof defaultTableFeatures, DndPerson>[] = [
  {
    id: 'identity',
    header: 'Identity',
    columns: [
      { accessorKey: 'name', header: 'Name', size: 170 },
      { accessorKey: 'department', header: 'Department', size: 160 },
    ],
  },
  { accessorKey: 'status', header: 'Status', size: 110 },
  { accessorKey: 'email', header: 'Email', size: 190 },
  {
    id: 'metrics',
    header: 'Metrics',
    columns: [
      { accessorKey: 'progress', header: 'Progress', size: 120 },
      { accessorKey: 'level', header: 'Level', size: 110 },
    ],
  },
]

@Component({
  selector: 'table-group-dnd-example',
  standalone: true,
  imports: [TableExampleRender, TableSortableHost, BlockDragOverlay, CheckboxRoot, CheckboxControl, CheckboxIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './group-dnd.html',
})
export class TableGroupDndExample {
  protected readonly grouped = signal(true)
  protected readonly message = signal('拖动 Identity / Metrics 分组表头，整组会一起跟其它列交换。')
  protected readonly order = signal<string[]>(getColumnBlocks(true).map((block) => block.id))

  private changed = false
  private readonly containerId = signal('default')

  protected readonly blocks = computed(() => getColumnBlocks(this.grouped()))
  private readonly blockById = computed(
    () => new Map(this.blocks().map((block) => [block.id, block])),
  )

  protected readonly binding = useSortable<string[]>(
    () => ({
      items: this.order(),
      axis: 'x',
      onChange: (next) => {
        this.changed = true
        const blockById = this.blockById()
        const blockNames = next.map((id) => blockById.get(id)?.label ?? id)
        this.order.set(next)
        this.message.set(`块顺序已更新：${blockNames.join(' → ')}`)
      },
      onDragStart: ({ active }) => {
        this.changed = false
        const block = this.blockById().get(String(active.id))
        this.message.set(
          this.grouped() && block && block.columnIds.length > 1
            ? `正在拖动「${block.label}」整组（${block.columnIds.join('、')}）……`
            : `正在拖动「${block?.label ?? active.id}」……`,
        )
      },
      onDragEnd: ({ dropped, active }) => {
        if (this.changed) return
        const label = this.blockById().get(String(active.id))?.label ?? active.id
        this.message.set(
          dropped ? `「${label}」没有落到有效位置。` : `「${label}」已回到原位。`,
        )
      },
      onDragCancel: () => this.message.set('已取消拖拽，块顺序未变。'),
    }),
    this.containerId,
  )

  // 预览：块顺序 → 叶列顺序，作为受控 columnOrder；表头表体一起按预览重排。
  protected readonly previewOrder = computed(() => this.binding.previewItems())

  protected readonly table = useTable(() => ({
    data: groupDndData,
    columns,
    getRowId: (row: DndPerson) => row.id,
    // 受控列顺序归进 columnOrder 组；纯 state，无 manual 概念。
    columnOrder: { state: expandBlockOrder(this.previewOrder(), this.blocks()) },
  }))

  private readonly activeBlockId = computed(() => {
    const id = this.binding.snapshot().activeId
    return id ? String(id) : null
  })

  protected readonly activeBlock = computed(() => {
    const id = this.activeBlockId()
    return id ? this.blockById().get(id) : undefined
  })

  protected readonly getHeaderProps = (
    header: { isPlaceholder: boolean; subHeaders?: unknown[]; column: { id: string } },
  ): TableRenderAttrs | undefined => {
    // 分组表头（有 subHeaders）代表整个块；独立列绑在叶表头。
    // 组内叶表头不绑 item，否则一个块会有多个拖拽把手、几何判定错乱。
    if (header.isPlaceholder) return undefined
    const blocks = this.blocks()
    const blockById = this.blockById()
    const grouped = this.grouped()
    const isGroupHeader = (header.subHeaders?.length ?? 0) > 0
    const columnId = String(header.column.id)
    const blockId = isGroupHeader ? columnId : findBlockId(columnId, blocks)
    if (!grouped && isGroupHeader) return undefined
    if (grouped && !isGroupHeader && (blockById.get(blockId)?.columnIds.length ?? 0) > 1) {
      return undefined
    }
    return {
      class: 'cursor-grab touch-none select-none',
      style: this.binding.getItemStyle(blockId),
      dataSortableId: blockId,
      pointerdown: (event: PointerEvent) => this.binding.startDrag(event, blockId),
    }
  }

  protected readonly getCellProps = (cell: { column: { id: string } }): TableRenderAttrs => {
    const blockId = findBlockId(String(cell.column.id), this.blocks())
    return {
      dataSortableMotionId: blockId,
      // active 块由 core 统一弱化，不隐藏：隐藏会留下整块空白。
      style: sortableMotionStyle(this.binding, blockId),
    }
  }

  protected setGrouped(event: Event): void {
    const next = (event.target as HTMLInputElement).checked
    if (next === this.grouped()) return
    const leafOrder = expandBlockOrder(this.order(), this.blocks())
    const nextBlocks = getColumnBlocks(next)
    this.order.set(reflowBlockOrder(leafOrder, nextBlocks))
    this.grouped.set(next)
    this.message.set(
      next
        ? '已开启整组拖拽：Identity / Metrics 各作为一块，跟独立列交换。'
        : '已关闭整组拖拽：六列各自独立，退化为普通列排序。',
    )
  }
}
