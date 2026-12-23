import {
  ExampleFrame,
  RenderTable,
  rowDndData,
  rowDndTopIds,
  rowDndBottomIds,
  type DndRow,
} from './_table-example-utils'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/solid/primitive/table'
import { Radio, RadioGroup } from '@fex-design/solid/primitive/radio'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/solid/primitive/checkbox'
import { useSortable } from '@fex-design/solid/primitive/sortable'
import { cn } from '@fex-design/utils'
import { For, Show, createMemo, createSignal } from 'solid-js'
import { Portal } from 'solid-js/web'
import { RowDragOverlay } from './_table-dnd-overlay'
import {
  applyRowDrop,
  collectRowMeta,
  collectRowMetas,
  ROW_DND_HINT,
  flattenByBands,
  rowPinningFrom,
  syncTreeZones,
  zonesAfterDrop,
  type RowZoneMap,
  canReorderRows,
  type TableCrossZoneMode,
} from './_table-row-dnd'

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

export function RowDndExample() {
  const [rows, setRows] = createSignal<DndRow[]>(rowDndData)
  const [committedOrder, setCommittedOrder] = createSignal<string[]>(INITIAL_ORDER)
  // 示例默认三个限制都不勾：可自由跨父级 / 跨层级 / 跨固定区；勾选对应开关才启用限制。
  const [restrictCrossParent, setRestrictCrossParent] = createSignal(false)
  const [restrictCrossLevel, setRestrictCrossLevel] = createSignal(false)
  const [restrictPinnedCrossing, setRestrictPinnedCrossing] = createSignal(false)
  const [crossZoneMode, setCrossZoneMode] = createSignal<TableCrossZoneMode>('insert')
  const [zones, setZones] = createSignal<RowZoneMap>(INITIAL_ZONES)
  const [message, setMessage] = createSignal(ROW_DND_HINT)
  let changed = false
  let dropEnd: { activeId: string; overId: string } | null = null

  const rowMetas = () => collectRowMetas(rows(), zones())

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
  const sortable = useSortable<string[]>(() => ({
    items: committedOrder(),
    axis: 'y',
    reorderMode: crossZoneMode(),
    canDrop: (context) => {
      const activeId = context.snapshot.activeId
      const overId = context.snapshot.overId
      if (activeId && overId) {
        dropEnd = { activeId: String(activeId), overId: String(overId) }
      }
      return canReorderRows(rowMetas(), {
        allowCrossParent: !restrictCrossParent(),
        allowCrossLevel: !restrictCrossLevel(),
        allowPinnedCrossing: !restrictPinnedCrossing(),
        activeId,
        overId,
      })
    },
    onChange: (order) => {
      changed = true
      // 必须用「落点 zone」展平：若沿用旧 zone，跨区移动会被重新排回原 band。
      const drop = dropEnd
      const currentZones = zones()
      const currentRows = rows()
      const rawZones =
        !restrictPinnedCrossing() && drop
          ? zonesAfterDrop(
              currentZones,
              drop.activeId,
              drop.overId,
              currentRows,
              crossZoneMode(),
            )
          : currentZones
      const crossed = rawZones !== currentZones
      const nextRows = applyRowDrop(currentRows, order, {
        allowCrossParent: !restrictCrossParent(),
        allowCrossLevel: !restrictCrossLevel(),
        activeId: drop?.activeId,
        overId: drop?.overId,
      })
      const nextZones = crossed ? syncTreeZones(nextRows, rawZones) : currentZones
      const nextOrder = flattenByBands(nextRows, nextZones)
      setZones(nextZones)
      setRows(nextRows)
      setCommittedOrder(nextOrder)
      setMessage(ROW_DND_HINT)
    },
    onDragStart: () => {
      changed = false
      dropEnd = null
      setMessage(ROW_DND_HINT)
    },
    onDragEnd: ({ dropped, active }) => {
      if (!changed) {
        setMessage(
          dropped
            ? `「${active.id}」被拒绝：当前勾选的限制不允许这个落点。`
            : `「${active.id}」没有落到有效位置。`,
        )
      }
    },
    onDragCancel: () => setMessage(ROW_DND_HINT),
  }))

  // 拖拽中让 active 行临时采用 over 行所在区，跨区移动才有跟手的分区预览。
  // 必须用 memo：直接写函数会让 useTable 的配置访问到整个 snapshot（含仅样式更新的 notify），
  // 每次 notify 都生成新 data 引用，<For> 重建整表节点，FLIP 过渡随之丢失。
  const activeId = createMemo(() => (sortable.activeId ? String(sortable.activeId) : null))
  const overId = createMemo(() => (sortable.overId ? String(sortable.overId) : null))
  const previewOrder = () => sortable.previewItems() as string[]
  const previewRows = createMemo(() =>
    applyRowDrop(rows(), previewOrder(), {
      allowCrossParent: !restrictCrossParent(),
      allowCrossLevel: !restrictCrossLevel(),
      activeId: activeId(),
      overId: overId(),
    }),
  )
  const previewZones = createMemo(() => {
    const currentZones = zones()
    const active = activeId()
    const over = overId()
    const rawZones =
      !restrictPinnedCrossing() && active && over && active !== over
        ? zonesAfterDrop(currentZones, active, over, rows(), crossZoneMode())
        : currentZones
    return rawZones !== currentZones ? syncTreeZones(previewRows(), rawZones) : currentZones
  })

  const table = useTable<typeof defaultTableFeatures, DndRow>(() => ({
    data: previewRows(),
    columns,
    getRowId: (row) => row.id,
    getSubRows: (row) => row.children,
    // 受控行固定归进 rowPinning 组；树展开状态本地计算
    // （column: false 关掉展开列自动插入，本例不渲染展开列）。
    rowPinning: { state: rowPinningFrom(previewOrder(), previewZones()) },
    expanded: { column: false },
    initialState: { expanded: true },
  }))

  return (
    <div class="w-full min-w-0 space-y-3">
      <div class="flex flex-wrap items-center gap-3 text-xs">
        <For
          each={
            [
              ['restrictCrossParent', '限制跨父级', restrictCrossParent, setRestrictCrossParent],
              ['restrictCrossLevel', '限制跨层级', restrictCrossLevel, setRestrictCrossLevel],
              [
                'restrictPinnedCrossing',
                '限制跨越固定区',
                restrictPinnedCrossing,
                setRestrictPinnedCrossing,
              ],
            ] as const
          }
        >
          {([, label, checked, setChecked]) => (
            <CheckboxRoot>
              <CheckboxControl
                checked={checked()}
                onChange={(event) => setChecked(event.currentTarget.checked)}
              />
              <CheckboxIndicator />
              <CheckboxLabel>{label}</CheckboxLabel>
            </CheckboxRoot>
          )}
        </For>
        <span class="ms-2 text-muted-foreground">跨区语义</span>
        <RadioGroup
          value={crossZoneMode()}
          onChange={(value) => setCrossZoneMode(value as TableCrossZoneMode)}
          orientation="horizontal"
        >
          <label class="inline-flex items-center gap-1">
            <Radio value="insert" />
            插入式（ag-grid）
          </label>
          <label class="inline-flex items-center gap-1">
            <Radio value="swap" />
            交换式
          </label>
        </RadioGroup>
      </div>
      <p class="text-xs text-muted-foreground">{message()}</p>

      <ExampleFrame>
        <RenderTable
          table={table}
          scroll={{ x: 680 }}
          getRowProps={(row) => {
            const id = String(row.id)
            const props = sortable.getItemProps(id) as Record<string, any>
            return {
              ...props,
                class: cn('cursor-grab touch-none select-none', props.class as string),
            }
          }}
          getCellProps={(cell) => {
            const id = String(cell.row.id)
            return {
              ref: (element: HTMLElement | null) => sortable.registerMotionTarget(id, element),
              // active 行由 core 统一弱化，不隐藏：隐藏会留下整行空白。
              style: {
                ...sortable.getMotionStyle(id),
                ...(cell.column.id === 'name' && cell.row.depth > 0
                  ? { 'padding-left': `${16 + cell.row.depth * 20}px` }
                  : {}),
              },
            }
          }}
        />
      </ExampleFrame>

      <Show when={sortable.activeId}>
        <Portal mount={document.body}>
          <RowDragOverlay
            table={table}
            rowId={String(sortable.activeId)}
            style={sortable.getOverlayStyle()}
            snap
          />
        </Portal>
      </Show>

      <ul className="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
        <li>
          <strong className="text-foreground">限制跨父级</strong>：勾选时只能在同一父行的兄弟行之间换顺序；取消后可拖到任意行上/下——拖到某行下方成为其子行，拖到上方成为其同级行（缩进随之变化）。
        </li>
        <li>
          <strong className="text-foreground">限制跨层级</strong>：勾选时落点行必须与拖动行缩进深度相同；取消后允许改变层级深度。
        </li>
        <li>
          <strong className="text-foreground">限制跨越固定区</strong>：p-03 初始固定在顶部、p-04 固定在底部；勾选时行不能跨越 top / center / bottom 三个固定区，取消后可拖入任意区（子行跟随父行）。
        </li>
        <li>
          <strong className="text-foreground">跨区语义</strong>：insert 拖进哪个区就加入哪个区；swap 让被拖行与落点行互换位置与固定归属（连同各自子行一起换区）。
        </li>
        <li>
          <strong className="text-foreground">实时预览</strong>：拖拽中 previewItems 同时驱动数据与 rowPinning，整行（含子行）按预览顺序重排，FLIP motion 负责动画，松手才提交最终顺序。
        </li>
      </ul>
    </div>
  )
}
