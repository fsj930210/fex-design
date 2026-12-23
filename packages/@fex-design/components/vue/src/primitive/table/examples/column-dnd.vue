<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  TableColumnsPanel,
  defaultTableFeatures,
  useTable,
} from '@fex-design/vue/primitive/table'
import { Radio, RadioGroup } from '@fex-design/vue/primitive/radio'
import {
  CheckboxControl,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
} from '@fex-design/vue/primitive/checkbox'
import { useSortable } from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import { ExampleFrame, RenderTable } from './_table-example-utils'
import TableColumnDragOverlay from './_table-column-drag-overlay.vue'
import { createElementRefFactory } from './_table-element-ref'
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

const message = ref(COLUMN_DND_HINT)
const columnOrder = ref<string[]>(INITIAL_ORDER)
// 组件默认自由；这里显式加限制，演示"用户真的需要限制时怎么加"。
const restrictPinnedCrossing = ref(false)
const restrictGroupSplitting = ref(false)
const crossZoneMode = ref<TableCrossZoneMode>('insert')
const zones = ref<Record<string, TableColumnZone>>(INITIAL_ZONES)
let changed = false
let dropEnd: { activeId: string; overId: string } | null = null
const elementRef = createElementRefFactory()

const columnMetas = computed<TableColumnDndMeta[]>(() =>
  COLUMN_META.map((meta) => ({
    ...meta,
    zone: zones.value[meta.id] ?? meta.zone,
  })),
)

const zoneName = (zone: TableColumnZone) =>
  zone === 'start' ? '左侧固定区' : zone === 'end' ? '右侧固定区' : '中间滚动区'

// items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染，避免受控回流冲掉手势。
const sortable = useSortable<string[]>(() => ({
  items: columnOrder.value,
  axis: 'x',
  reorderMode: crossZoneMode.value,
  canDrop: (context) => {
    const activeId = context.snapshot.activeId
    const overId = context.snapshot.overId
    if (activeId && overId) {
      dropEnd = { activeId: String(activeId), overId: String(overId) }
    }
    return canReorderColumnIds(context.items, columnMetas.value, {
      allowPinnedCrossing: !restrictPinnedCrossing.value,
      allowGroupSplitting: !restrictGroupSplitting.value,
      sourceOrder: columnOrder.value,
    })
  },
  onChange: (order) => {
    changed = true
    columnOrder.value = order
    message.value = COLUMN_DND_HINT
  },
  onDrop: ({ active, over }) => {
    if (restrictPinnedCrossing.value || !over) return
    const id = String(active.id)
    const overId = String(over.id)
    const next = zonesAfterDrop(zones.value, id, overId, crossZoneMode.value)
    if (next === zones.value) return
    const previous = zones.value
    zones.value = next
    message.value =
      crossZoneMode.value === 'swap'
        ? `「${id}」与「${overId}」交换：${zoneName(previous[id]!)} ↔ ${zoneName(next[id]!)}。`
        : `「${id}」已移动到${zoneName(next[id]!)}。`
  },
  onDragStart: () => {
    changed = false
    dropEnd = null
    message.value = COLUMN_DND_HINT
  },
  onDragEnd: ({ active }) => {
    if (!changed) {
      message.value = dropEnd
        ? `「${active.id}」被拒绝：当前勾选的限制不允许这个落点。`
        : COLUMN_DND_HINT
    }
  },
  onDragCancel: () => {
    message.value = COLUMN_DND_HINT
  },
}))

const previewOrder = computed(() => sortable.previewItems.value as string[])
// 拖拽中按落点语义预览分区：insert 只有 active 换区，swap 两者归属对调。
const previewZones = computed<Record<string, TableColumnZone>>(() => {
  const activeId = sortable.activeId.value ? String(sortable.activeId.value) : null
  const overId = sortable.overId.value ? String(sortable.overId.value) : null
  if (restrictPinnedCrossing.value || !activeId || !overId || !zones.value[overId]) {
    return zones.value
  }
  return zonesAfterDrop(zones.value, activeId, overId, crossZoneMode.value)
})
const previewPinning = computed(() => pinningFrom(previewOrder.value, previewZones.value))

// 关键：把预览顺序作为受控 state 交给表格，表头与表体一起按预览顺序重排。
// 受控列顺序与固定区分别归进各自组；纯 state，无 manual 概念。
// 组内 state 直接传 computed：封装会在运行时解包并保持依赖追踪。
const table = useTable({
  data: people,
  columns,
  getRowId: (row: any) => row.id,
  columnOrder: { state: previewOrder },
  columnPinning: { state: previewPinning },
})

const activeId = computed(() =>
  sortable.activeId.value ? String(sortable.activeId.value) : null,
)

function getHeaderProps(header: any) {
  if (header.isPlaceholder || header.subHeaders?.length) return undefined
  const id = String(header.column.id)
  const props = sortable.getItemProps(id)
  return {
    ...props,
    ref: elementRef(`head:${id}`, (element) => {
      ;(props.ref as ((el: unknown) => void) | undefined)?.(element)
      return () => (props.ref as ((el: unknown) => void) | undefined)?.(null)
    }),
    style: sortable.getItemStyle(id),
    class: cn('cursor-grab touch-none select-none'),
    'data-slot': 'table-head',
    'data-sortable-id': id,
  }
}

function getCellProps(cell: any) {
  const id = String(cell.column.id)
  return {
    ref: elementRef(`cell:${cell.id}`, (element) =>
      sortable.registerMotionTarget(id, element),
    ),
    // active 列的表体由 core 统一弱化（与表头同一块投影），
    // 这里不再隐藏：隐藏会在表体留下整块空白，看起来像数据丢了。
    style: sortable.getMotionStyle(id),
  }
}

function onPanelChange(order: string[]) {
  columnOrder.value = order
}
function onPinnedCrossingChange(event: Event) {
  restrictPinnedCrossing.value = (event.target as HTMLInputElement).checked
}
function onGroupSplittingChange(event: Event) {
  restrictGroupSplitting.value = (event.target as HTMLInputElement).checked
}
function onCrossZoneChange(value: unknown) {
  crossZoneMode.value = value as TableCrossZoneMode
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <div class="flex flex-wrap items-center gap-3 text-xs">
      <TableColumnsPanel :table="table" :show-checkbox="false" :on-change="onPanelChange" />
      <CheckboxRoot>
        <CheckboxControl :checked="restrictPinnedCrossing" @change="onPinnedCrossingChange" />
        <CheckboxIndicator />
        <CheckboxLabel>限制跨越固定区</CheckboxLabel>
      </CheckboxRoot>
      <CheckboxRoot>
        <CheckboxControl :checked="restrictGroupSplitting" @change="onGroupSplittingChange" />
        <CheckboxIndicator />
        <CheckboxLabel>限制拆分分组</CheckboxLabel>
      </CheckboxRoot>
      <span class="ms-2 text-muted-foreground">跨区语义</span>
      <RadioGroup
        :value="crossZoneMode"
        orientation="horizontal"
        @change="onCrossZoneChange"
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
    <p class="text-xs text-muted-foreground">{{ message }}</p>

    <ExampleFrame>
      <RenderTable
        :table="table"
        :scroll="{ x: 680 }"
        :get-header-props="getHeaderProps"
        :get-cell-props="getCellProps"
      />
    </ExampleFrame>

    <Teleport v-if="activeId" to="body">
      <TableColumnDragOverlay
        :table="table"
        :column-id="activeId"
        :style="sortable.getOverlayStyle()"
      />
    </Teleport>

    <ul class="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
      <li>
        <strong class="text-foreground">限制跨越固定区</strong>：勾选时列不能跨左侧固定区 / 中间滚动区 / 右侧固定区移动；取消后可拖入任意区，固定归属跟随落点。
      </li>
      <li>
        <strong class="text-foreground">限制拆分分组</strong>：勾选时同一分组的叶列必须相邻（status 插进 Identity 组内会被拒绝）；取消后可拆开分组。
      </li>
      <li>
        <strong class="text-foreground">跨区语义</strong>：insert 拖进哪个区就加入哪个区；swap 让被拖列与落点列互换位置与固定归属（例如 status 换到 name 的位置后 status 变固定、name 变回不固定）。
      </li>
      <li>
        <strong class="text-foreground">实时预览</strong>：拖拽中 previewItems 作为受控 columnOrder / columnPinning，表头与表体一起按预览顺序重排，FLIP motion 负责动画，松手才提交最终顺序。
      </li>
      <li>
        <strong class="text-foreground">分组 + 固定</strong>：Identity 组的 name 固定在左侧、department 留在中间，组头在两段各出现一次；顺序由 columnPinning 与 columnOrder 共同决定。
      </li>
      <li>
        <strong class="text-foreground">开关来源</strong>：以上限制都是示例自己实现的落点校验（canReorderColumnIds 写在示例 helper 里），组件本身不内建固定区或分组限制。
      </li>
    </ul>
  </div>
</template>
