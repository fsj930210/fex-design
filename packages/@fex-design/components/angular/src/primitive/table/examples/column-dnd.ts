import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/primitive/radio'
import {
  useSortable,
  defaultTableFeatures,
  TableColumnsPanel,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import { ColumnDragOverlay } from './_parts/sortable-overlays'
import { TableSortableHost, sortableMotionStyle } from './_parts/table-sortable'
import { TableExampleRender, type TableRenderAttrs } from './_parts/table-render'
import {
  COLUMN_META,
  INITIAL_ORDER,
  INITIAL_ZONES,
  columns,
  people,
  pinningFrom,
  zonesAfterDrop,
  canReorderColumnIds,
  type TableColumnDndMeta,
  type TableColumnZone,
  type TableCrossZoneMode,  COLUMN_DND_HINT,
} from './_table-column-dnd'

function zoneName(zone: TableColumnZone): string {
  return zone === 'start' ? '左侧固定区' : zone === 'end' ? '右侧固定区' : '中间滚动区'
}

@Component({
  selector: 'table-column-dnd-example',
  standalone: true,
  imports: [
    TableColumnsPanel,
    TableExampleRender,
    TableSortableHost,
    ColumnDragOverlay,
    CheckboxRoot,
    CheckboxControl,
    CheckboxIndicator,
    Radio,
    RadioGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './column-dnd.html',
})
export class TableColumnDndExample {
  protected readonly message = signal(COLUMN_DND_HINT)
  protected readonly columnOrder = signal<string[]>(INITIAL_ORDER)
  // 组件默认自由；这里显式加限制，演示"用户真的需要限制时怎么加"。
  protected readonly restrictPinnedCrossing = signal(false)
  protected readonly restrictGroupSplitting = signal(false)
  protected readonly crossZoneMode = signal<TableCrossZoneMode>('insert')
  protected readonly zones = signal<Record<string, TableColumnZone>>(INITIAL_ZONES)

  private changed = false
  private dropEnd: { activeId: string; overId: string } | null = null
  private readonly containerId = signal('default')

  private readonly columnMetas = computed<TableColumnDndMeta[]>(() => {
    const zones = this.zones()
    return COLUMN_META.map((meta) => ({ ...meta, zone: zones[meta.id] ?? meta.zone }))
  })

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染，避免受控回流冲掉手势。
  protected readonly binding = useSortable<string[]>(
    () => ({
      items: this.columnOrder(),
      axis: 'x',
      reorderMode: this.crossZoneMode(),
      canDrop: (context) => {
        const activeId = context.snapshot.activeId
        const overId = context.snapshot.overId
        if (activeId && overId) {
          this.dropEnd = { activeId: String(activeId), overId: String(overId) }
        }
        return canReorderColumnIds(context.items, this.columnMetas(), {
          allowPinnedCrossing: !this.restrictPinnedCrossing(),
          allowGroupSplitting: !this.restrictGroupSplitting(),
          sourceOrder: this.columnOrder(),
        })
      },
      onChange: (order) => {
        this.changed = true
        this.columnOrder.set(order)
        this.message.set(COLUMN_DND_HINT)
      },
      onDrop: ({ active, over }) => {
        if (this.restrictPinnedCrossing() || !over) return
        const id = String(active.id)
        const overId = String(over.id)
        const current = this.zones()
        const next = zonesAfterDrop(current, id, overId, this.crossZoneMode())
        if (next === current) return
        this.zones.set(next)
        this.message.set(
          this.crossZoneMode() === 'swap'
            ? `「${id}」与「${overId}」交换：${zoneName(current[id]!)} ↔ ${zoneName(next[id]!)}。`
            : `「${id}」已移动到${zoneName(next[id]!)}。`,
        )
      },
      onDragStart: () => {
        this.changed = false
        this.dropEnd = null
        this.message.set(COLUMN_DND_HINT)
      },
      onDragEnd: ({ active }) => {
        if (!this.changed) {
          this.message.set(
            this.dropEnd ? `「${active.id}」被拒绝：当前勾选的限制不允许这个落点。` : COLUMN_DND_HINT,
          )
        }
      },
      onDragCancel: () => this.message.set(COLUMN_DND_HINT),
    }),
    this.containerId,
  )

  // 拖拽中按落点语义预览分区：insert 只有 active 换区，swap 两者归属对调。
  private readonly activeId = computed(() => {
    const id = this.binding.snapshot().activeId
    return id ? String(id) : null
  })
  private readonly overId = computed(() => {
    const id = this.binding.snapshot().overId
    return id ? String(id) : null
  })
  private readonly previewZones = computed<Record<string, TableColumnZone>>(() => {
    const activeId = this.activeId()
    const overId = this.overId()
    const zones = this.zones()
    return !this.restrictPinnedCrossing() && activeId && overId && zones[overId]
      ? zonesAfterDrop(zones, activeId, overId, this.crossZoneMode())
      : zones
  })

  // 关键：把预览顺序作为受控 state 交给表格，表头与表体一起按预览顺序重排。
  protected readonly previewOrder = computed(() => this.binding.previewItems())

  protected readonly table = useTable(() => ({
    data: people,
    columns,
    getRowId: (row: (typeof people)[number]) => row.id,
    // 受控列顺序与固定区分别归进各自组；纯 state，无 manual 概念。
    columnOrder: { state: this.previewOrder() },
    columnPinning: { state: pinningFrom(this.previewOrder(), this.previewZones()) },
  }))

  protected readonly getHeaderProps = (
    header: { isPlaceholder: boolean; subHeaders?: unknown[]; column: { id: string } },
  ): TableRenderAttrs | undefined => {
    if (header.isPlaceholder || header.subHeaders?.length) return undefined
    const id = String(header.column.id)
    return {
      class: 'cursor-grab touch-none select-none',
      style: this.binding.getItemStyle(id),
      dataSortableId: id,
      pointerdown: (event: PointerEvent) => this.binding.startDrag(event, id),
    }
  }

  protected readonly getCellProps = (cell: { column: { id: string } }): TableRenderAttrs => {
    const id = String(cell.column.id)
    return {
      dataSortableMotionId: id,
      // active 列的表体由 core 统一弱化（与表头同一块投影），这里不再隐藏：
      // 隐藏会在表体留下整块空白，看起来像数据丢了。
      style: sortableMotionStyle(this.binding, id),
    }
  }

  protected setColumnOrder(order: string[]): void {
    this.columnOrder.set(order)
  }

  protected setRestrictPinnedCrossing(event: Event): void {
    this.restrictPinnedCrossing.set((event.target as HTMLInputElement).checked)
  }

  protected setRestrictGroupSplitting(event: Event): void {
    this.restrictGroupSplitting.set((event.target as HTMLInputElement).checked)
  }

  protected setCrossZoneMode(value: RadioValue): void {
    if (value === 'insert' || value === 'swap') this.crossZoneMode.set(value)
  }
}
