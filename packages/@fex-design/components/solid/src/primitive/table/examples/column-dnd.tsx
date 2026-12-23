import {
  TableColumnsPanel,
  defaultTableFeatures,
  useTable,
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
import { Show, createMemo, createSignal } from 'solid-js'
import { Portal } from 'solid-js/web'
import { ColumnDragOverlay } from './_table-dnd-overlay'
import { ExampleFrame, RenderTable } from './_table-example-utils'
import {
  COLUMN_META,
  type DndPerson,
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

export function ColumnDndExample() {
  const [message, setMessage] = createSignal(COLUMN_DND_HINT)
  const [columnOrder, setColumnOrder] = createSignal<string[]>(INITIAL_ORDER)
  // 组件默认自由；这里显式加限制，演示"用户真的需要限制时怎么加"。
  const [restrictPinnedCrossing, setRestrictPinnedCrossing] = createSignal(false)
  const [restrictGroupSplitting, setRestrictGroupSplitting] = createSignal(false)
  const [crossZoneMode, setCrossZoneMode] = createSignal<TableCrossZoneMode>('insert')
  const [zones, setZones] = createSignal<Record<string, TableColumnZone>>(INITIAL_ZONES)
  let changed = false
  let dropEnd: { activeId: string; overId: string } | null = null

  const columnMetas = (): TableColumnDndMeta[] =>
    COLUMN_META.map((meta) => ({
      ...meta,
      zone: zones()[meta.id] ?? meta.zone,
    }))

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染，避免受控回流冲掉手势。
  const sortable = useSortable<string[]>(() => ({
    items: columnOrder(),
    axis: 'x',
    reorderMode: crossZoneMode(),
    canDrop: (context) => {
      const activeId = context.snapshot.activeId
      const overId = context.snapshot.overId
      if (activeId && overId) {
        dropEnd = { activeId: String(activeId), overId: String(overId) }
      }
      return canReorderColumnIds(context.items, columnMetas(), {
        allowPinnedCrossing: !restrictPinnedCrossing(),
        allowGroupSplitting: !restrictGroupSplitting(),
        sourceOrder: columnOrder(),
      })
    },
    onChange: (order) => {
      changed = true
      setColumnOrder(order)
      setMessage(COLUMN_DND_HINT)
    },
    onDrop: ({ active, over }) => {
      if (restrictPinnedCrossing() || !over) return
      const id = String(active.id)
      const overId = String(over.id)
      const currentZones = zones()
      const next = zonesAfterDrop(currentZones, id, overId, crossZoneMode())
      if (next === currentZones) return
      setZones(next)
      const zoneName = (zone: TableColumnZone) =>
        zone === 'start' ? '左侧固定区' : zone === 'end' ? '右侧固定区' : '中间滚动区'
      setMessage(
        crossZoneMode() === 'swap'
          ? `「${id}」与「${overId}」交换：${zoneName(currentZones[id]!)} ↔ ${zoneName(next[id]!)}。`
          : `「${id}」已移动到${zoneName(next[id]!)}。`,
      )
    },
    onDragStart: () => {
      changed = false
      dropEnd = null
      setMessage(COLUMN_DND_HINT)
    },
    onDragEnd: ({ active }) => {
      if (!changed) {
        setMessage(
          dropEnd
            ? `「${active.id}」被拒绝：当前勾选的限制不允许这个落点。`
            : COLUMN_DND_HINT,
        )
      }
    },
    onDragCancel: () => setMessage(COLUMN_DND_HINT),
  }))

  // 拖拽中按落点语义预览分区：insert 只有 active 换区，swap 两者归属对调。
  // 用 memo 隔离仅样式更新带来的 snapshot 变化，避免每次 notify 都重建列节点导致 FLIP 丢失。
  const activeId = createMemo(() => (sortable.activeId ? String(sortable.activeId) : null))
  const overId = createMemo(() => (sortable.overId ? String(sortable.overId) : null))
  const previewZones = createMemo(() => {
    const currentZones = zones()
    const active = activeId()
    const over = overId()
    return !restrictPinnedCrossing() && active && over && currentZones[over]
      ? zonesAfterDrop(currentZones, active, over, crossZoneMode())
      : currentZones
  })

  // 关键：把预览顺序作为受控 state 交给表格，表头与表体一起按预览顺序重排。
  const previewOrder = () => sortable.previewItems() as string[]
  const table = useTable<typeof defaultTableFeatures, DndPerson>(() => ({
    data: people,
    columns,
    getRowId: (row) => row.id,
    // 受控列顺序与固定区分别归进各自组；纯 state，无 manual 概念。
    columnOrder: { state: previewOrder() },
    columnPinning: { state: pinningFrom(previewOrder(), previewZones()) },
  }))

  return (
    <div class="w-full min-w-0 space-y-3">
      <div class="flex flex-wrap items-center gap-3 text-xs">
        <TableColumnsPanel table={table} showCheckbox={false} onChange={setColumnOrder} />
        <CheckboxRoot>
          <CheckboxControl
            checked={restrictPinnedCrossing()}
            onChange={(event) => setRestrictPinnedCrossing(event.currentTarget.checked)}
          />
          <CheckboxIndicator />
          <CheckboxLabel>限制跨越固定区</CheckboxLabel>
        </CheckboxRoot>
        <CheckboxRoot>
          <CheckboxControl
            checked={restrictGroupSplitting()}
            onChange={(event) => setRestrictGroupSplitting(event.currentTarget.checked)}
          />
          <CheckboxIndicator />
          <CheckboxLabel>限制拆分分组</CheckboxLabel>
        </CheckboxRoot>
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
          getHeaderProps={(header) => {
            if (header.isPlaceholder || header.subHeaders?.length) return undefined
            const id = String(header.column.id)
            const props = sortable.getItemProps(id) as Record<string, any>
            return {
              ...props,
              class: cn('cursor-grab touch-none select-none', props.class as string),
              'data-slot': 'table-head',
              'data-sortable-id': id,
            }
          }}
          getCellProps={(cell) => {
            const id = String(cell.column.id)
            return {
              ref: (element: HTMLElement | null) => sortable.registerMotionTarget(id, element),
              // active 列的表体由 core 统一弱化（与表头同一块投影），
              // 这里不再隐藏：隐藏会在表体留下整块空白，看起来像数据丢了。
              style: sortable.getMotionStyle(id),
            }
          }}
        />
      </ExampleFrame>

      <Show when={sortable.activeId}>
        <Portal mount={document.body}>
          <ColumnDragOverlay
            table={table}
            columnId={String(sortable.activeId)}
            style={sortable.getOverlayStyle()}
          />
        </Portal>
      </Show>

      <ul className="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
        <li>
          <strong className="text-foreground">限制跨越固定区</strong>：勾选时列不能跨左侧固定区 / 中间滚动区 / 右侧固定区移动；取消后可拖入任意区，固定归属跟随落点。
        </li>
        <li>
          <strong className="text-foreground">限制拆分分组</strong>：勾选时同一分组的叶列必须相邻（status 插进 Identity 组内会被拒绝）；取消后可拆开分组。
        </li>
        <li>
          <strong className="text-foreground">跨区语义</strong>：insert 拖进哪个区就加入哪个区；swap 让被拖列与落点列互换位置与固定归属（例如 status 换到 name 的位置后 status 变固定、name 变回不固定）。
        </li>
        <li>
          <strong className="text-foreground">实时预览</strong>：拖拽中 previewItems 作为受控 columnOrder / columnPinning，表头与表体一起按预览顺序重排，FLIP motion 负责动画，松手才提交最终顺序。
        </li>
        <li>
          <strong className="text-foreground">分组 + 固定</strong>：Identity 组的 name 固定在左侧、department 留在中间，组头在两段各出现一次；顺序由 columnPinning 与 columnOrder 共同决定。
        </li>
        <li>
          <strong className="text-foreground">开关来源</strong>：以上限制都是示例自己实现的落点校验（canReorderColumnIds 写在示例 helper 里），组件本身不内建固定区或分组限制。
        </li>
      </ul>
    </div>
  )
}
