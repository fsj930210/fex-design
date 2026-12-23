import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core'
import {
  useSortable,
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/angular/primitive/table'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/angular/primitive/checkbox'
import { Radio, RadioGroup, type RadioValue } from '@fex-design/angular/primitive/radio'
import { RowDragOverlay } from './_parts/sortable-overlays'
import { TableSortableHost, sortableMotionStyle } from './_parts/table-sortable'
import { TableExampleRender, type TableRenderAttrs } from './_parts/table-render'
import {
  applyRowDrop,
  collectRowMeta,
  collectRowMetas,
  flattenByBands,
  ROW_DND_HINT,
  rowPinningFrom,
  syncTreeZones,
  zonesAfterDrop,
  type RowZoneMap,
  canReorderRows,
  type TableCrossZoneMode,
  type TableRowDndMeta,
} from './_table-row-dnd'
import {
  rowDndBottomIds,
  rowDndData,
  rowDndTopIds,
  type DndRow,
} from './_table-data-hierarchy'

const columns: ColumnDef<typeof defaultTableFeatures, DndRow>[] = [
  { accessorKey: 'name', header: 'Name', size: 220 },
  { accessorKey: 'department', header: 'Department', size: 160 },
  { accessorKey: 'status', header: 'Status', size: 120 },
  {
    accessorKey: 'progress',
    header: 'Progress',
    size: 110,
    cell: ({ getValue }) => `${getValue<number>()}%`,
  },
]


const INITIAL_META = collectRowMeta(rowDndData, rowDndTopIds, rowDndBottomIds)
const INITIAL_ZONES: RowZoneMap = Object.fromEntries(
  INITIAL_META.map((meta) => [meta.id, meta.zone]),
)
// RenderTable 按 top → center → bottom 三个 band 渲染，Sortable 的几何判定必须用同一顺序。
const INITIAL_ORDER = flattenByBands(rowDndData, INITIAL_ZONES)

@Component({
  selector: 'table-row-dnd-example',
  standalone: true,
  imports: [TableExampleRender, TableSortableHost, RowDragOverlay, CheckboxRoot, CheckboxControl, CheckboxIndicator, Radio, RadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './row-dnd.html',
})
export class TableRowDndExample {
  protected readonly rows = signal<DndRow[]>(rowDndData)
  protected readonly committedOrder = signal<string[]>(INITIAL_ORDER)
  // 示例默认三个限制都不勾：可自由跨父级 / 跨层级 / 跨固定区；勾选对应开关才启用限制。
  protected readonly restrictCrossParent = signal(false)
  protected readonly restrictCrossLevel = signal(false)
  protected readonly restrictPinnedCrossing = signal(false)
  protected readonly crossZoneMode = signal<TableCrossZoneMode>('insert')
  protected readonly zones = signal<RowZoneMap>(INITIAL_ZONES)
  protected readonly message = signal(ROW_DND_HINT)

  private changed = false
  private dropEnd: { activeId: string; overId: string } | null = null
  private readonly containerId = signal('default')

  private readonly rowMetas = computed<TableRowDndMeta[]>(() =>
    collectRowMetas(this.rows(), this.zones()),
  )

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
  protected readonly binding = useSortable<string[]>(
    () => ({
      items: this.committedOrder(),
      axis: 'y',
      reorderMode: this.crossZoneMode(),
      canDrop: (context) => {
        const activeId = context.snapshot.activeId
        const overId = context.snapshot.overId
        if (activeId && overId) {
          this.dropEnd = { activeId: String(activeId), overId: String(overId) }
        }
        return canReorderRows(this.rowMetas(), {
          allowCrossParent: !this.restrictCrossParent(),
          allowCrossLevel: !this.restrictCrossLevel(),
          allowPinnedCrossing: !this.restrictPinnedCrossing(),
          activeId,
          overId,
        })
      },
      onChange: (order) => {
        this.changed = true
        // 必须用「落点 zone」展平：若沿用旧 zone，跨区移动会被重新排回原 band。
        const drop = this.dropEnd
        const currentZones = this.zones()
        const currentRows = this.rows()
        const rawZones =
          !this.restrictPinnedCrossing() && drop
            ? zonesAfterDrop(
                currentZones,
                drop.activeId,
                drop.overId,
                currentRows,
                this.crossZoneMode(),
              )
            : currentZones
        const crossed = rawZones !== currentZones
        const nextRows = applyRowDrop(currentRows, order, {
          allowCrossParent: !this.restrictCrossParent(),
          allowCrossLevel: !this.restrictCrossLevel(),
          activeId: drop?.activeId,
          overId: drop?.overId,
        })
        const nextZones = crossed ? syncTreeZones(nextRows, rawZones) : currentZones
        const nextOrder = flattenByBands(nextRows, nextZones)
        this.zones.set(nextZones)
        this.rows.set(nextRows)
        this.committedOrder.set(nextOrder)
        this.message.set(ROW_DND_HINT)
      },
      onDragStart: () => {
        this.changed = false
        this.dropEnd = null
        this.message.set(ROW_DND_HINT)
      },
      onDragEnd: ({ active }) => {
        if (this.changed) return
        this.message.set(
          this.dropEnd ? `「${active.id}」被拒绝：当前勾选的限制不允许这个落点。` : ROW_DND_HINT,
        )
      },
      onDragCancel: () => this.message.set(ROW_DND_HINT),
    }),
    this.containerId,
  )

  // 拖拽中让 active 行临时采用 over 行所在区，跨区移动才有跟手的分区预览。
  private readonly activeId = computed(() => {
    const id = this.binding.snapshot().activeId
    return id ? String(id) : null
  })
  private readonly overId = computed(() => {
    const id = this.binding.snapshot().overId
    return id ? String(id) : null
  })
  // 关键：预览顺序同时驱动数据顺序与行固定，拖拽中整张表（含子行与固定区）实时重排。
  protected readonly previewOrder = computed(() => this.binding.previewItems())
  private readonly previewRows = computed(() =>
    applyRowDrop(this.rows(), this.previewOrder(), {
      allowCrossParent: !this.restrictCrossParent(),
      allowCrossLevel: !this.restrictCrossLevel(),
      activeId: this.activeId(),
      overId: this.overId(),
    }),
  )
  private readonly previewZones = computed<RowZoneMap>(() => {
    const activeId = this.activeId()
    const overId = this.overId()
    const zones = this.zones()
    if (this.restrictPinnedCrossing() || !activeId || !overId || activeId === overId) return zones
    const rawZones = zonesAfterDrop(zones, activeId, overId, this.rows(), this.crossZoneMode())
    return rawZones !== zones ? syncTreeZones(this.previewRows(), rawZones) : zones
  })

  protected readonly table = useTable(() => ({
    data: this.previewRows(),
    columns,
    getRowId: (row: DndRow) => row.id,
    getSubRows: (row: DndRow) => row.children,
    // 受控行固定归进 rowPinning 组；树展开状态本地计算
    // （column: false 关掉展开列自动插入，本例不渲染展开列）。
    rowPinning: { state: rowPinningFrom(this.previewOrder(), this.previewZones()) },
    expanded: { column: false },
    initialState: { expanded: true as const },
  }))

  protected readonly getRowProps = (row: any): TableRenderAttrs => ({
    class: 'cursor-grab touch-none select-none',
    // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，避免 tr + td 嵌套 transform 翻倍。
    dataSortableId: String(row.id),
    pointerdown: (event: PointerEvent) => this.binding.startDrag(event, String(row.id)),
  })

  protected readonly getCellProps = (cell: any): TableRenderAttrs => ({
    dataSortableMotionId: String(cell.row.id),
    // active 行由 core 统一弱化，不隐藏：隐藏会留下整行空白。
    style: {
      ...sortableMotionStyle(this.binding, String(cell.row.id)),
      ...(cell.column.id === 'name' && cell.row.depth > 0
        ? { paddingLeft: `${16 + cell.row.depth * 20}px` }
        : {}),
    },
  })

  protected setRestrictCrossParent(event: Event): void {
    this.restrictCrossParent.set((event.target as HTMLInputElement).checked)
  }

  protected setRestrictCrossLevel(event: Event): void {
    this.restrictCrossLevel.set((event.target as HTMLInputElement).checked)
  }

  protected setRestrictPinnedCrossing(event: Event): void {
    this.restrictPinnedCrossing.set((event.target as HTMLInputElement).checked)
  }

  protected setCrossZoneMode(value: RadioValue): void {
    if (value === 'insert' || value === 'swap') this.crossZoneMode.set(value)
  }
}
