<script setup lang="ts">
import { computed, ref } from 'vue'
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
import TableRowDragOverlay from './_table-row-drag-overlay.vue'
import { createElementRefFactory } from './_table-element-ref'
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

const rows = ref<DndRow[]>(rowDndData)
const committedOrder = ref<string[]>(INITIAL_ORDER)
// 示例默认三个限制都不勾：可自由跨父级 / 跨层级 / 跨固定区；勾选对应开关才启用限制。
const restrictCrossParent = ref(false)
const restrictCrossLevel = ref(false)
const restrictPinnedCrossing = ref(false)
const crossZoneMode = ref<TableCrossZoneMode>('insert')
const zones = ref<RowZoneMap>(INITIAL_ZONES)
const message = ref(ROW_DND_HINT)
let changed = false
let dropEnd: { activeId: string; overId: string } | null = null
const elementRef = createElementRefFactory()

// 父子关系、层级和固定区都可能被拖拽改变，每次按当前树重新计算元信息。
const rowMetas = computed(() => collectRowMetas(rows.value, zones.value))

// items 是「已提交顺序」，拖拽中保持不变；previewItems 只用于渲染。
const sortable = useSortable<string[]>(() => ({
  items: committedOrder.value,
  axis: 'y',
  reorderMode: crossZoneMode.value,
  canDrop: (context) => {
    const activeId = context.snapshot.activeId
    const overId = context.snapshot.overId
    if (activeId && overId) {
      dropEnd = { activeId: String(activeId), overId: String(overId) }
    }
    return canReorderRows(rowMetas.value, {
      allowCrossParent: !restrictCrossParent.value,
      allowCrossLevel: !restrictCrossLevel.value,
      allowPinnedCrossing: !restrictPinnedCrossing.value,
      activeId: activeId ? String(activeId) : null,
      overId: overId ? String(overId) : null,
    })
  },
  onChange: (order) => {
    changed = true
    // 必须用「落点 zone」展平：若沿用旧 zone，跨区移动会被重新排回原 band。
    const drop = dropEnd
    const previousZones = zones.value
    const rawZones =
      !restrictPinnedCrossing.value && drop
        ? zonesAfterDrop(previousZones, drop.activeId, drop.overId, rows.value, crossZoneMode.value)
        : previousZones
    const crossed = rawZones !== previousZones
    const nextRows = applyRowDrop(rows.value, order, {
      allowCrossParent: !restrictCrossParent.value,
      allowCrossLevel: !restrictCrossLevel.value,
      activeId: drop?.activeId,
      overId: drop?.overId,
    })
    const nextZones = crossed ? syncTreeZones(nextRows, rawZones) : previousZones
    const nextOrder = flattenByBands(nextRows, nextZones)
    zones.value = nextZones
    rows.value = nextRows
    committedOrder.value = nextOrder
    message.value = ROW_DND_HINT
  },
  onDragStart: () => {
    changed = false
    dropEnd = null
    message.value = ROW_DND_HINT
  },
  onDragEnd: ({ active }) => {
    if (!changed) {
      message.value = dropEnd
        ? `「${active.id}」被拒绝：当前勾选的限制不允许这个落点。`
        : ROW_DND_HINT
    }
  },
  onDragCancel: () => {
    message.value = ROW_DND_HINT
  },
}))

// 拖拽中让 active 行临时采用 over 行所在区，跨区移动才有跟手的分区预览。
const activeId = computed(() =>
  sortable.activeId.value ? String(sortable.activeId.value) : null,
)
const overId = computed(() => (sortable.overId.value ? String(sortable.overId.value) : null))
const previewOrder = computed(() => sortable.previewItems.value as string[])
const previewRows = computed(() =>
  applyRowDrop(rows.value, previewOrder.value, {
    allowCrossParent: !restrictCrossParent.value,
    allowCrossLevel: !restrictCrossLevel.value,
    activeId: activeId.value,
    overId: overId.value,
  }),
)
const previewZones = computed<RowZoneMap>(() => {
  const currentZones = zones.value
  if (
    restrictPinnedCrossing.value ||
    !activeId.value ||
    !overId.value ||
    activeId.value === overId.value
  ) {
    return currentZones
  }
  const rawZones = zonesAfterDrop(
    currentZones,
    activeId.value,
    overId.value,
    rows.value,
    crossZoneMode.value,
  )
  return rawZones !== currentZones
    ? syncTreeZones(previewRows.value, rawZones)
    : currentZones
})
const previewPinning = computed(() => rowPinningFrom(previewOrder.value, previewZones.value))

// 关键：预览顺序同时驱动 rowDndData 与 rowPinning，拖拽中整张表（含子行与固定区）实时重排。
const table = useTable({
  data: previewRows,
  columns,
  getRowId: (row) => row.id,
  getSubRows: (row: DndRow) => row.children,
  // 受控行固定归进 rowPinning 组；树展开状态本地计算
  // （column: false 关掉展开列自动插入，本例不渲染展开列）。
  // 组内 state 直接传 computed：封装会在运行时解包并保持依赖追踪。
  rowPinning: { state: previewPinning },
  expanded: { column: false },
  initialState: { expanded: true },
})

function getRowProps(row: any) {
  const id = String(row.id)
  const props = sortable.getItemProps(id)
  return {
    ...props,
    ref: elementRef(`row:${id}`, (element) => {
      ;(props.ref as ((el: unknown) => void) | undefined)?.(element)
      return () => (props.ref as ((el: unknown) => void) | undefined)?.(null)
    }),
    // 行本身不挂 motion style：<td> 已带同一份 FLIP 位移/透明度，
    // <tr> 与 <td> 是嵌套关系，双层 transform 会把行移动距离翻倍、松手前回弹闪烁。
    class: cn('cursor-grab touch-none select-none'),
  }
}

function getCellProps(cell: any) {
  const id = String(cell.row.id)
  return {
    ref: elementRef(`cell:${cell.id}`, (element) =>
      sortable.registerMotionTarget(id, element),
    ),
    // active 行由 core 统一弱化，不隐藏：隐藏会留下整行空白。
    style: {
      ...sortable.getMotionStyle(id),
      ...(cell.column.id === 'name' && cell.row.depth > 0
        ? { paddingLeft: `${16 + cell.row.depth * 20}px` }
        : {}),
    },
  }
}

function onCrossParentChange(event: Event) {
  restrictCrossParent.value = (event.target as HTMLInputElement).checked
}
function onCrossLevelChange(event: Event) {
  restrictCrossLevel.value = (event.target as HTMLInputElement).checked
}
function onPinnedCrossingChange(event: Event) {
  restrictPinnedCrossing.value = (event.target as HTMLInputElement).checked
}
function onCrossZoneChange(value: unknown) {
  crossZoneMode.value = value as TableCrossZoneMode
}
</script>

<template>
  <div class="w-full min-w-0 space-y-3">
    <div class="flex flex-wrap items-center gap-3 text-xs">
      <CheckboxRoot>
        <CheckboxControl :checked="restrictCrossParent" @change="onCrossParentChange" />
        <CheckboxIndicator />
        <CheckboxLabel>限制跨父级</CheckboxLabel>
      </CheckboxRoot>
      <CheckboxRoot>
        <CheckboxControl :checked="restrictCrossLevel" @change="onCrossLevelChange" />
        <CheckboxIndicator />
        <CheckboxLabel>限制跨层级</CheckboxLabel>
      </CheckboxRoot>
      <CheckboxRoot>
        <CheckboxControl :checked="restrictPinnedCrossing" @change="onPinnedCrossingChange" />
        <CheckboxIndicator />
        <CheckboxLabel>限制跨越固定区</CheckboxLabel>
      </CheckboxRoot>
      <span class="ms-2 text-muted-foreground">跨区语义</span>
      <RadioGroup :value="crossZoneMode" orientation="horizontal" @change="onCrossZoneChange">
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
        :get-row-props="getRowProps"
        :get-cell-props="getCellProps"
      />
    </ExampleFrame>

    <Teleport v-if="activeId" to="body">
      <TableRowDragOverlay
        :table="table"
        :row-id="activeId"
        :style="sortable.getOverlayStyle()"
        :snap="true"
      />
    </Teleport>

    <ul class="list-disc space-y-1 ps-5 text-xs text-muted-foreground">
      <li>
        <strong class="text-foreground">限制跨父级</strong>：勾选时只能在同一父行的兄弟行之间换顺序；取消后可拖到任意行上/下——拖到某行下方成为其子行，拖到上方成为其同级行（缩进随之变化）。
      </li>
      <li>
        <strong class="text-foreground">限制跨层级</strong>：勾选时落点行必须与拖动行缩进深度相同；取消后允许改变层级深度。
      </li>
      <li>
        <strong class="text-foreground">限制跨越固定区</strong>：p-03 初始固定在顶部、p-04 固定在底部；勾选时行不能跨越 top / center / bottom 三个固定区，取消后可拖入任意区（子行跟随父行）。
      </li>
      <li>
        <strong class="text-foreground">跨区语义</strong>：insert 拖进哪个区就加入哪个区；swap 让被拖行与落点行互换位置与固定归属（连同各自子行一起换区）。
      </li>
      <li>
        <strong class="text-foreground">实时预览</strong>：拖拽中 previewItems 同时驱动数据与 rowPinning，整行（含子行）按预览顺序重排，FLIP motion 负责动画，松手才提交最终顺序。
      </li>
    </ul>
  </div>
</template>
