<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ExampleFrame,
  RenderTable,
  groupDndData,
  type DndPerson,
} from './_table-example-utils'
import {
  defaultTableFeatures,
  useTable,
  type ColumnDef,
} from '@fex-design/vue/primitive/table'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/vue/primitive/checkbox'
import { useSortable } from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import TableBlockDragOverlay from './_table-block-drag-overlay.vue'
import { createElementRefFactory } from './_table-element-ref'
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

const grouped = ref(true)
const message = ref('拖动 Identity / Metrics 分组表头，整组会一起跟其它列交换。')
const order = ref<string[]>(getColumnBlocks(true).map((b) => b.id))
let changed = false
const elementRef = createElementRefFactory()

const blocks = computed(() => getColumnBlocks(grouped.value))
const blockById = computed(() => new Map(blocks.value.map((block) => [block.id, block])))

const sortable = useSortable<string[]>(() => ({
  items: order.value,
  axis: 'x',
  onChange: (next) => {
    changed = true
    const blockNames = next.map((id) => blockById.value.get(id)?.label ?? id)
    order.value = next
    message.value = `块顺序已更新：${blockNames.join(' → ')}`
  },
  onDragStart: ({ active }) => {
    changed = false
    const block = blockById.value.get(String(active.id))
    message.value =
      grouped.value && block && block.columnIds.length > 1
        ? `正在拖动「${block.label}」整组（${block.columnIds.join('、')}）……`
        : `正在拖动「${block?.label ?? active.id}」……`
  },
  onDragEnd: ({ dropped, active }) => {
    if (!changed) {
      message.value = dropped
        ? `「${blockById.value.get(String(active.id))?.label ?? active.id}」没有落到有效位置。`
        : `「${blockById.value.get(String(active.id))?.label ?? active.id}」已回到原位。`
    }
  },
  onDragCancel: () => {
    message.value = '已取消拖拽，块顺序未变。'
  },
}))

// 预览：块顺序 → 叶列顺序，作为受控 columnOrder；表头表体一起按预览重排。
const previewOrder = computed(() => sortable.previewItems.value as string[])
const previewColumnOrder = computed(() => expandBlockOrder(previewOrder.value, blocks.value))
const table = useTable({
  data: groupDndData,
  columns,
  getRowId: (row) => row.id,
  // 受控列顺序归进 columnOrder 组；纯 state，无 manual 概念。
  // 组内 state 直接传 computed：封装会在运行时解包并保持依赖追踪。
  columnOrder: { state: previewColumnOrder },
})

const activeId = computed(() =>
  sortable.activeId.value ? String(sortable.activeId.value) : null,
)
const activeBlock = computed(() => (activeId.value ? blockById.value.get(activeId.value) : undefined))

function handleGroupedChange(next: boolean) {
  if (next === grouped.value) return
  const leafOrder = expandBlockOrder(order.value, blocks.value)
  const nextBlocks = getColumnBlocks(next)
  order.value = reflowBlockOrder(leafOrder, nextBlocks)
  grouped.value = next
  message.value = next
    ? '已开启整组拖拽：Identity / Metrics 各作为一块，跟独立列交换。'
    : '已关闭整组拖拽：六列各自独立，退化为普通列排序。'
}

function onGroupedCheckboxChange(event: Event) {
  handleGroupedChange((event.target as HTMLInputElement).checked)
}

function getHeaderProps(header: any) {
  // 分组表头（有 subHeaders）代表整个块；独立列绑在叶表头。
  // 组内叶表头不绑 item，否则一个块会有多个拖拽把手、几何判定错乱。
  if (header.isPlaceholder) return undefined
  const isGroupHeader = (header.subHeaders?.length ?? 0) > 0
  const columnId = String(header.column.id)
  const blockId = isGroupHeader ? columnId : findBlockId(columnId, blocks.value)
  if (!grouped.value && isGroupHeader) return undefined
  if (
    grouped.value &&
    !isGroupHeader &&
    (blockById.value.get(blockId)?.columnIds.length ?? 0) > 1
  ) {
    return undefined
  }
  const props = sortable.getItemProps(blockId)
  return {
    ...props,
    ref: elementRef(`head:${blockId}`, (element) => {
      ;(props.ref as ((el: unknown) => void) | undefined)?.(element)
      return () => (props.ref as ((el: unknown) => void) | undefined)?.(null)
    }),
    style: sortable.getItemStyle(blockId),
    class: cn('cursor-grab touch-none select-none'),
    'data-slot': 'table-head',
    'data-sortable-id': blockId,
  }
}

function getCellProps(cell: any) {
  const blockId = findBlockId(String(cell.column.id), blocks.value)
  return {
    ref: elementRef(`cell:${cell.id}`, (element) =>
      sortable.registerMotionTarget(blockId, element),
    ),
    // active 块由 core 统一弱化，不隐藏：隐藏会留下整块空白。
    style: sortable.getMotionStyle(blockId),
  }
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <div class="flex flex-wrap items-center gap-5 text-xs">
      <CheckboxRoot>
        <CheckboxControl :checked="grouped" @change="onGroupedCheckboxChange" />
        <CheckboxIndicator />
        <CheckboxLabel>按分组整组拖拽</CheckboxLabel>
      </CheckboxRoot>
      <span class="text-muted-foreground">
        {{
          grouped ? '当前：Identity / Metrics 整组作为拖拽单元' : '当前：每列都是独立拖拽单元'
        }}
      </span>
    </div>
    <p class="text-xs text-muted-foreground">{{ message }}</p>

    <ExampleFrame>
      <RenderTable
        :table="table"
        :scroll="{ x: 760 }"
        :get-header-props="getHeaderProps"
        :get-cell-props="getCellProps"
      />
    </ExampleFrame>

    <Teleport v-if="activeId" to="body">
      <TableBlockDragOverlay
        :table="table"
        :block="activeBlock"
        :style="sortable.getOverlayStyle()"
      />
    </Teleport>

    <ul class="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
      <li>
        <strong class="text-foreground">整组交换</strong>：items 是「块」——Identity（Name +
        Department）、Metrics（Progress + Level）各是一块，Status / Email
        各是一块。拖动 Identity 分组表头，它带着两个叶列一起跟目标块交换，表头与表体同步飞。
      </li>
      <li>
        <strong class="text-foreground">把手归属</strong>
        ：分组块把拖拽把手绑在分组表头（colSpan
        那一行），组内叶表头不重复绑定；独立列绑在自己的叶表头。这样一块只有一个拖拽源。
      </li>
      <li>
        <strong class="text-foreground">按设置决定</strong>
        ：关闭「按分组整组拖拽」后，块退化为六个独立叶列，行为与普通列排序一致；切换时按当前列位置重排，不会重置顺序。
      </li>
      <li>
        <strong class="text-foreground">跟手预览</strong>
        ：整组拖动时 overlay 渲染分组表头 +
        组内每个叶列的表头和每一行的单元格，原位置整块留空，不会像「标签在飘、表体空一块」。
      </li>
    </ul>
  </div>
</template>
