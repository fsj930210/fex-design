import { ExampleFrame, RenderTable, groupDndData, type DndPerson } from './_table-example-utils'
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
import { BlockDragOverlay } from './_table-dnd-overlay'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/react/primitive/table'
import {
  expandBlockOrder,
  findBlockId,
  getColumnBlocks,
  reflowBlockOrder,
} from './_table-group-dnd'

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

export function GroupDndExample() {
  const [grouped, setGrouped] = useState(true)
  const [message, setMessage] = useState(
    '拖动 Identity / Metrics 分组表头，整组会一起跟其它列交换。',
  )
  const [order, setOrder] = useState<string[]>(() => getColumnBlocks(true).map((b) => b.id))
  const changedRef = useRef(false)

  const blocks = getColumnBlocks(grouped)
  const blockById = new Map(blocks.map((block) => [block.id, block]))

  const sortable = useSortable({
    items: order,
    axis: 'x',
    onChange: (next) => {
      changedRef.current = true
      const blockNames = next.map((id) => blockById.get(id)?.label ?? id)
      setOrder(next)
      setMessage(`块顺序已更新：${blockNames.join(' → ')}`)
    },
    onDragStart: ({ active }) => {
      changedRef.current = false
      const block = blockById.get(String(active.id))
      setMessage(
        grouped && block && block.columnIds.length > 1
          ? `正在拖动「${block.label}」整组（${block.columnIds.join('、')}）……`
          : `正在拖动「${block?.label ?? active.id}」……`,
      )
    },
    onDragEnd: ({ dropped, active }) => {
      if (!changedRef.current)
        setMessage(
          dropped
            ? `「${blockById.get(String(active.id))?.label ?? active.id}」没有落到有效位置。`
            : `「${blockById.get(String(active.id))?.label ?? active.id}」已回到原位。`,
        )
    },
    onDragCancel: () => setMessage('已取消拖拽，块顺序未变。'),
  })

  // 预览：块顺序 → 叶列顺序，作为受控 columnOrder；表头表体一起按预览重排。
  const previewOrder = sortable.previewItems as string[]
  const table = useTable({
    data: groupDndData,
    columns,
    getRowId: (row) => row.id,
    // 受控列顺序归进 columnOrder 组；纯 state，无 manual 概念。
    columnOrder: { state: expandBlockOrder(previewOrder, blocks) },
  })

  const activeBlockId = sortable.activeId ? String(sortable.activeId) : null
  const activeBlock = activeBlockId ? blockById.get(activeBlockId) : undefined

  function handleGroupedChange(next: boolean) {
    if (next === grouped) return
    const leafOrder = expandBlockOrder(order, blocks)
    const nextBlocks = getColumnBlocks(next)
    setOrder(reflowBlockOrder(leafOrder, nextBlocks))
    setGrouped(next)
    setMessage(
      next
        ? '已开启整组拖拽：Identity / Metrics 各作为一块，跟独立列交换。'
        : '已关闭整组拖拽：六列各自独立，退化为普通列排序。',
    )
  }

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-5 text-xs">
        <CheckboxRoot>
          <CheckboxControl
            checked={grouped}
            onChange={(event) => handleGroupedChange(event.currentTarget.checked)}
          />
          <CheckboxIndicator />
          <CheckboxLabel>按分组整组拖拽</CheckboxLabel>
        </CheckboxRoot>
        <span className="text-muted-foreground">
          {grouped ? '当前：Identity / Metrics 整组作为拖拽单元' : '当前：每列都是独立拖拽单元'}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">{message}</p>

      <ExampleFrame>
        <RenderTable
          table={table}
          scroll={{ x: 760 }}
          getHeaderProps={(header) => {
            // 分组表头（有 subHeaders）代表整个块；独立列绑在叶表头。
            // 组内叶表头不绑 item，否则一个块会有多个拖拽把手、几何判定错乱。
            if (header.isPlaceholder) return undefined
            const isGroupHeader = header.subHeaders?.length > 0
            const columnId = String(header.column.id)
            const blockId = isGroupHeader ? columnId : findBlockId(columnId, blocks)
            if (!grouped && isGroupHeader) return undefined
            if (grouped && !isGroupHeader && (blockById.get(blockId)?.columnIds.length ?? 0) > 1)
              return undefined
            const props = sortable.getItemProps(blockId)
            return {
              ...props,
              className: cn('cursor-grab touch-none select-none', props.className as string),
              'data-slot': 'table-head',
              'data-sortable-id': blockId,
            } as never
          }}
          getCellProps={(cell) => {
            const blockId = findBlockId(String(cell.column.id), blocks)
            return {
              ref: (element: HTMLElement | null) => sortable.registerMotionTarget(blockId, element),
              // active 块由 core 统一弱化，不隐藏：隐藏会留下整块空白。
              style: sortable.getMotionStyle(blockId) as never,
            } as never
          }}
        />
      </ExampleFrame>

      {activeBlock &&
        createPortal(
          <BlockDragOverlay table={table} block={activeBlock} style={sortable.getOverlayStyle()} />,
          document.body,
        )}

      <ul className="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
        <li>
          <strong className="text-foreground">整组交换</strong>：items 是「块」——Identity（Name +
          Department）、Metrics（Progress + Level）各是一块，Status / Email 各是一块。拖动 Identity
          分组表头，它带着两个叶列一起跟目标块交换，表头与表体同步飞。
        </li>
        <li>
          <strong className="text-foreground">把手归属</strong>
          ：分组块把拖拽把手绑在分组表头（colSpan
          那一行），组内叶表头不重复绑定；独立列绑在自己的叶表头。这样一块只有一个拖拽源。
        </li>
        <li>
          <strong className="text-foreground">按设置决定</strong>
          ：关闭「按分组整组拖拽」后，块退化为六个独立叶列，行为与普通列排序一致；切换时按当前列位置重排，不会重置顺序。
        </li>
        <li>
          <strong className="text-foreground">跟手预览</strong>
          ：整组拖动时 overlay 渲染分组表头 +
          组内每个叶列的表头和每一行的单元格，原位置整块留空，不会像「标签在飘、表体空一块」。
        </li>
      </ul>
    </div>
  )
}
