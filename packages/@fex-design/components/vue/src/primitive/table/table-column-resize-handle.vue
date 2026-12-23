<script setup lang="ts" generic="TFeatures extends TableFeatures">
import type { Header, TableFeatures } from '@tanstack/vue-table'
import { autoSizeColumns, type ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import type { StyleValue } from 'vue'
import {
  tableColumnResizeHandleClassName,
  tableColumnResizePreviewClassName,
  tableColumnResizePreviewLabelClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { computed, shallowRef, useAttrs, type ClassValue } from 'vue'

defineOptions({ name: 'TableColumnResizeHandle', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    header: Header<TFeatures, any>
    label?: string
    onResizeStart?: (header: Header<TFeatures, any>) => void
    onResizeEnd?: (header: Header<TFeatures, any>) => void
    /** 双击时覆盖默认 core autosize；不传则量内容并把列宽设为刚好装下。 */
    onDoubleClickAutoSize?: (header: Header<TFeatures, any>) => void
    /** 透传给 core 测量器。 */
    autoSizeOptions?: ColumnAutoSizeOptions
  }>(),
  { label: 'Resize column' },
)

const attrs = useAttrs()

type ColumnResizingSnapshot = {
  startSize?: number | null
  deltaOffset?: number | null
  deltaPercentage?: number | null
  columnSizingStart?: [string, number][]
}
type GuideRect = { top: number; height: number; boundaryX: number }

// 与 TanStack 的提交公式保持一致：所有叶列按同一个 deltaPercentage 缩放。
// onEnd 模式下 deltaOffset / deltaPercentage 在拖动中持续更新，但 columnSizing
// 要到松手才提交，所以预览值只能从这里算。
function getPreviewSize(column: Record<string, any>, state: ColumnResizingSnapshot) {
  const start =
    state.columnSizingStart?.find(([id]) => id === column.id)?.[1] ??
    state.startSize ??
    column.getSize?.()
  if (typeof start !== 'number') return null
  const raw = start * (1 + (state.deltaPercentage ?? 0))
  const min = column.columnDef?.minSize ?? 20
  const max = column.columnDef?.maxSize ?? Number.MAX_SAFE_INTEGER
  return { start, size: Math.round(Math.min(Math.max(raw, min), max)) }
}

const api = () => props.header as unknown as Record<string, any>
const resizeHandler = computed(() => api().getResizeHandler as ((event: Event) => void) | undefined)
// 未注册 columnResizingFeature 时 TanStack 不会挂载这些方法，
// 公共表格示例复用同一个 RenderTable，不能因为某个示例没开 sizing 就抛错。
const canResize = computed(
  () => api().column?.getCanResize?.() === true && Boolean(resizeHandler.value),
)
const resizing = computed(() => api().column?.getIsResizing?.() ?? false)
const table = computed(() => (api().column as any).table)
const resizeState = computed<ColumnResizingSnapshot | undefined>(() =>
  table.value?.atoms?.columnResizing?.get?.(),
)
const isOnEnd = computed(() => table.value?.options?.columnResizeMode === 'onEnd')
const preview = computed(() =>
  resizing.value && isOnEnd.value && resizeState.value
    ? getPreviewSize(api().column as Record<string, any>, resizeState.value)
    : null,
)
const rtl = computed(() => table.value?.options?.columnResizeDirection === 'rtl')
const guide = shallowRef<GuideRect | null>(null)

const previewStyle = computed(() => {
  const currentPreview = preview.value
  const currentGuide = guide.value
  if (!currentPreview || !currentGuide) return undefined
  return {
    left:
      currentGuide.boundaryX +
      (rtl.value
        ? -(currentPreview.size - currentPreview.start)
        : currentPreview.size - currentPreview.start),
    top: currentGuide.top,
    height: currentGuide.height,
  }
})
const handleClass = computed(() =>
  cn(tableColumnResizeHandleClassName, attrs.class as ClassValue),
)

function restAttrs(): Record<string, unknown> {
  const {
    class: _class,
    onMousedown: _onMousedown,
    onMouseup: _onMouseup,
    onTouchstart: _onTouchstart,
    onTouchend: _onTouchend,
    onKeydown: _onKeydown,
    onDblclick: _onDblclick,
    ...rest
  } = attrs
  return rest
}

function start(event: MouseEvent | TouchEvent) {
  // 参考线用 fixed 定位贯穿表头与表体：拖动开始时记录表格视口范围和列边界。
  const element = event.currentTarget as HTMLElement | null
  const tableRect = element?.closest('table')?.getBoundingClientRect()
  const handleRect = element?.getBoundingClientRect()
  if (tableRect && handleRect) {
    guide.value = {
      top: tableRect.top,
      height: tableRect.height,
      boundaryX: rtl.value ? handleRect.left : handleRect.right,
    }
  }
  props.onResizeStart?.(props.header)
  // TanStack v9 的 getResizeHandler 依赖 header 作为 this 取 column；
  // 从 computed 里解构出来再调用会丢 this，必须在 api 上以方法形式调用。
  api().getResizeHandler?.()(event)
}

function handleDoubleClick() {
  if (props.onDoubleClickAutoSize) {
    props.onDoubleClickAutoSize(props.header)
  } else if (table.value) {
    autoSizeColumns(table.value as any, [api().column as any], props.autoSizeOptions)
  } else {
    api().column?.resetSize?.()
  }
}

function handleResizeEnd() {
  props.onResizeEnd?.(props.header)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') handleResizeEnd()
}

function styleValue(): StyleValue {
  return attrs.style as StyleValue
}
</script>

<template>
  <span
    v-if="canResize"
    v-bind="restAttrs()"
    role="separator"
    tabindex="0"
    :aria-label="props.label"
    aria-orientation="vertical"
    :data-resizing="resizing || undefined"
    :class="handleClass"
    :style="styleValue()"
    @dblclick="handleDoubleClick"
    @mousedown="start"
    @mouseup="handleResizeEnd"
    @touchstart="start"
    @touchend="handleResizeEnd"
    @keydown="handleKeydown"
  >
    <span
      v-if="preview && previewStyle"
      data-slot="table-column-resize-preview"
      :class="tableColumnResizePreviewClassName"
      :style="previewStyle"
      aria-hidden="true"
    >
      <span :class="tableColumnResizePreviewLabelClassName">{{ preview.size }}px</span>
    </span>
  </span>
</template>
