<script setup lang="ts" generic="TRow">
import { useVirtualizer } from '@tanstack/vue-virtual'
import { computed } from 'vue'
import TableBody from './table-body.vue'
import { useTableScrollViewport } from './helpers/table-scroll-context'
import type { TableVirtualBodyHandle } from './table-elements.types'

defineOptions({ name: 'TableVirtualBody' })

const props = withDefaults(
  defineProps<{
    items: readonly TRow[]
    columnCount: number
    estimateSize?: number | ((index: number) => number)
    overscan?: number
    getItemKey?: (index: number, item: TRow) => string | number
  }>(),
  { estimateSize: 40, overscan: 6 },
)

defineSlots<{
  default(binding: { item: TRow; index: number }): unknown
}>()

const shell = useTableScrollViewport()
const scrollElement = computed(() => shell.value?.element ?? null)
const virtualizer = useVirtualizer(
  computed(() => ({
    count: props.items.length,
    getScrollElement: () => scrollElement.value,
    // 外壳挂载首帧还没交出视口时先不订阅；拿到元素后的那次渲染会重新挂上。
    enabled: Boolean(scrollElement.value),
    estimateSize: (index: number) =>
      typeof props.estimateSize === 'function' ? props.estimateSize(index) : props.estimateSize,
    getItemKey: (index: number) => {
      const item = props.items[index]
      return item === undefined ? index : (props.getItemKey?.(index, item) ?? index)
    },
    overscan: props.overscan,
  })),
)

const virtualItems = computed(() => virtualizer.value.getVirtualItems())
const totalSize = computed(() => virtualizer.value.getTotalSize())
const paddingStart = computed(() => virtualItems.value[0]?.start ?? 0)
const lastVirtualItem = computed(() => virtualItems.value[virtualItems.value.length - 1])
const paddingEnd = computed(() =>
  lastVirtualItem.value ? Math.max(0, totalSize.value - lastVirtualItem.value.end) : 0,
)
const colSpan = computed(() => Math.max(1, props.columnCount))
const visibleRows = computed(() =>
  virtualItems.value.flatMap((virtualItem) => {
    const item = props.items[virtualItem.index]
    return item === undefined ? [] : [{ key: String(virtualItem.key), item, index: virtualItem.index }]
  }),
)

function scrollToIndex(
  index: number,
  options?: { align?: 'start' | 'center' | 'end' | 'auto'; behavior?: ScrollBehavior },
) {
  virtualizer.value.scrollToIndex(
    index,
    options as Parameters<typeof virtualizer.value.scrollToIndex>[1],
  )
}

defineExpose<TableVirtualBodyHandle>({
  scrollToIndex,
  getVisibleRange: () => ({
    start: virtualItems.value[0]?.index ?? 0,
    end: virtualItems.value[virtualItems.value.length - 1]?.index ?? -1,
  }),
})
</script>

<template>
  <TableBody>
    <template v-if="shell">
      <tr v-if="paddingStart > 0" aria-hidden="true">
        <td :colspan="colSpan" :style="{ height: `${paddingStart}px`, padding: 0, border: 0 }" />
      </tr>
      <template v-for="entry in visibleRows" :key="entry.key">
        <slot :item="entry.item" :index="entry.index" />
      </template>
      <tr v-if="paddingEnd > 0" aria-hidden="true">
        <td :colspan="colSpan" :style="{ height: `${paddingEnd}px`, padding: 0, border: 0 }" />
      </tr>
    </template>
    <!-- 不在滚动外壳里就没有可视区间可言，退回全量渲染，而不是画一张空表。 -->
    <template v-else>
      <template v-for="(item, index) in items" :key="getItemKey?.(index, item) ?? index">
        <slot :item="item" :index="index" />
      </template>
    </template>
  </TableBody>
</template>
