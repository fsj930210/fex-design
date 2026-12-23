import { useTable, defaultTableFeatures } from '@fex-design/react/primitive/table'
import {
  TableColumnsPanel,
} from '@fex-design/react/primitive/table'
import { Radio, RadioGroup } from '@fex-design/react/primitive/radio'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/react/primitive/checkbox'
import { useSortable } from '@fex-design/react/primitive/sortable'
import { cn } from '@fex-design/utils'
import { createPortal } from 'react-dom'
import { useRef, useState } from 'react'
import { ColumnDragOverlay } from './_table-dnd-overlay'
import { ExampleFrame, RenderTable } from './_table-example-utils'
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

export function ColumnDndExample() {
  const [message, setMessage] = useState(COLUMN_DND_HINT)
  const [columnOrder, setColumnOrder] = useState<string[]>(INITIAL_ORDER)
  // 组件默认自由；这里显式加限制，演示"用户真的需要限制时怎么加"。
  const [restrictPinnedCrossing, setRestrictPinnedCrossing] = useState(false)
  const [restrictGroupSplitting, setRestrictGroupSplitting] = useState(false)
  const [crossZoneMode, setCrossZoneMode] = useState<TableCrossZoneMode>('insert')
  const [zones, setZones] = useState<Record<string, TableColumnZone>>(INITIAL_ZONES)
  const changedRef = useRef(false)
  const dropEndRef = useRef<{ activeId: string; overId: string } | null>(null)
  const zonesRef = useRef(zones)
  zonesRef.current = zones

  const columnMetas: TableColumnDndMeta[] = COLUMN_META.map((meta) => ({
    ...meta,
    zone: zones[meta.id] ?? meta.zone,
  }))

  // items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染，避免受控回流冲掉手势。
  const sortable = useSortable({
    items: columnOrder,
    axis: 'x',
    reorderMode: crossZoneMode,
    canDrop: (context) => {
      const activeId = context.snapshot.activeId
      const overId = context.snapshot.overId
      if (activeId && overId) {
        dropEndRef.current = { activeId: String(activeId), overId: String(overId) }
      }
      return canReorderColumnIds(context.items, columnMetas, {
        allowPinnedCrossing: !restrictPinnedCrossing,
        allowGroupSplitting: !restrictGroupSplitting,
        sourceOrder: columnOrder,
      })
    },
    onChange: (order) => {
      changedRef.current = true
      setColumnOrder(order)
      setMessage(COLUMN_DND_HINT)
    },
    onDrop: ({ active, over }) => {
      if (restrictPinnedCrossing || !over) return
      const id = String(active.id)
      const overId = String(over.id)
      const next = zonesAfterDrop(zonesRef.current, id, overId, crossZoneMode)
      if (next === zonesRef.current) return
      setZones(next)
      const zoneName = (zone: TableColumnZone) =>
        zone === 'start' ? '左侧固定区' : zone === 'end' ? '右侧固定区' : '中间滚动区'
      setMessage(
        crossZoneMode === 'swap'
          ? `「${id}」与「${overId}」交换：${zoneName(zonesRef.current[id]!)} ↔ ${zoneName(next[id]!)}。`
          : `「${id}」已移动到${zoneName(next[id]!)}。`,
      )
    },
    onDragStart: () => {
      changedRef.current = false
      dropEndRef.current = null
      setMessage(COLUMN_DND_HINT)
    },
    onDragEnd: ({ active }) => {
      if (!changedRef.current) {
        setMessage(
          dropEndRef.current
            ? `「${active.id}」被拒绝：当前勾选的限制不允许这个落点。`
            : COLUMN_DND_HINT,
        )
      }
    },
    onDragCancel: () => setMessage(COLUMN_DND_HINT),
  })

  // 拖拽中按落点语义预览分区：insert 只有 active 换区，swap 两者归属对调。
  const activeId = sortable.activeId ? String(sortable.activeId) : null
  const overId = sortable.overId ? String(sortable.overId) : null
  const previewZones =
    !restrictPinnedCrossing && activeId && overId && zones[overId]
      ? zonesAfterDrop(zones, activeId, overId, crossZoneMode)
      : zones

  // 关键：把预览顺序作为受控 state 交给表格，表头与表体一起按预览顺序重排。
  const previewOrder = sortable.previewItems as string[]
  const table = useTable({
    data: people,
    columns,
    getRowId: (row) => row.id,
    // 受控列顺序与固定区分别归进各自组；纯 state，无 manual 概念。
    columnOrder: { state: previewOrder },
    columnPinning: { state: pinningFrom(previewOrder, previewZones) },
  })

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <TableColumnsPanel table={table} showCheckbox={false} onChange={setColumnOrder} />
        <CheckboxRoot>
          <CheckboxControl
            checked={restrictPinnedCrossing}
            onChange={(event) => setRestrictPinnedCrossing(event.currentTarget.checked)}
          />
          <CheckboxIndicator />
          <CheckboxLabel>限制跨越固定区</CheckboxLabel>
        </CheckboxRoot>
        <CheckboxRoot>
          <CheckboxControl
            checked={restrictGroupSplitting}
            onChange={(event) => setRestrictGroupSplitting(event.currentTarget.checked)}
          />
          <CheckboxIndicator />
          <CheckboxLabel>限制拆分分组</CheckboxLabel>
        </CheckboxRoot>
        <span className="ms-2 text-muted-foreground">跨区语义</span>
        <RadioGroup
          value={crossZoneMode}
          onChange={(value) => setCrossZoneMode(value as TableCrossZoneMode)}
          orientation="horizontal"
        >
          <label className="inline-flex items-center gap-1">
            <Radio value="insert" />
            插入式（ag-grid）
          </label>
          <label className="inline-flex items-center gap-1">
            <Radio value="swap" />
            交换式
          </label>
        </RadioGroup>
      </div>
      <p className="text-xs text-muted-foreground">{message}</p>

      <ExampleFrame>
        <RenderTable
          table={table}
          scroll={{ x: 680 }}
          getHeaderProps={(header) => {
            if (header.isPlaceholder || header.subHeaders?.length) return undefined
            const id = String(header.column.id)
            const props = sortable.getItemProps(id)
            return {
              ...props,
              className: cn('cursor-grab touch-none select-none', props.className as string),
              'data-slot': 'table-head',
              'data-sortable-id': id,
            } as never
          }}
          getCellProps={(cell) => {
            const id = String(cell.column.id)
            return {
              ref: (element: HTMLElement | null) => sortable.registerMotionTarget(id, element),
              // active 列的表体由 core 统一弱化（与表头同一块投影），
              // 这里不再隐藏：隐藏会在表体留下整块空白，看起来像数据丢了。
              style: sortable.getMotionStyle(id) as never,
            } as never
          }}
        />
      </ExampleFrame>

      {sortable.activeId &&
        createPortal(
          <ColumnDragOverlay
            table={table}
            columnId={String(sortable.activeId)}
            style={sortable.getOverlayStyle()}
          />,
          document.body,
        )}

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
