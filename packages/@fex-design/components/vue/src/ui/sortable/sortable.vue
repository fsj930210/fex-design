<script setup lang="ts">
import type {
  SortableActivation,
  SortableAxis,
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
  SortableDropContext,
  SortableDropEvent,
  SortableId,
  SortableItems,
  SortableMotionOptions,
} from '@fex-design/core/sortable/types'
import {
  SortableItem as PrimitiveSortableItem,
  SortableOverlay as PrimitiveSortableOverlay,
  SortableRegion as PrimitiveSortableRegion,
  SortableRoot as PrimitiveSortableRoot,
} from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import { computed, mergeProps, provide, useAttrs, useSlots } from 'vue'
import { sortableUiContextKey } from './sortable-context'
import { findSortableIndex, resolveSortableRegions, sortableRegionRows } from './sortable-helpers'
import type {
  SortableClassNames,
  SortableRegionConfig,
  SortableRowsSlotProps,
  SortableStyles,
} from './types'

defineOptions({ name: 'Sortable', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    items: SortableItems
    overlay?: boolean
    regions?: SortableRegionConfig[]
    axis?: SortableAxis
    activation?: SortableActivation[]
    disabled?: boolean | SortableId[]
    animation?: SortableMotionOptions
    canDrop?: (context: SortableDropContext<SortableItems>) => boolean
    classNames?: SortableClassNames
    styles?: SortableStyles
  }>(),
  { overlay: true },
)

const emit = defineEmits<{
  change: [items: SortableItems]
  'drag-start': [event: SortableDragStartEvent<SortableItems>]
  'drag-move': [event: SortableDragMoveEvent<SortableItems>]
  'drag-over': [event: SortableDragOverEvent<SortableItems>]
  drop: [event: SortableDropEvent<SortableItems>]
  'drag-end': [event: SortableDragEndEvent<SortableItems>]
  'drag-cancel': [event: SortableDragCancelEvent<SortableItems>]
}>()

// item 插槽暴露 id 与位置；行与浮层共用同一份内容。rows 插槽接管整块行区（树、分组、任意自定义行），
// 给了就不再渲染内置行，区域与行用 UI 入口导出的 SortableRegion / SortableItem 自己拼。
defineSlots<{
  default?: (props: { id: SortableId; index: number }) => unknown
  rows?: (props: SortableRowsSlotProps) => unknown
}>()

const slots = useSlots()

const attrs = useAttrs()

// SortableHandle 从这里取 classNames.handle / styles.handle，位置由用户在插槽里决定。
provide(sortableUiContextKey, {
  classNames: computed(() => props.classNames),
  styles: computed(() => props.styles),
})

const rootBinding = computed(() =>
  mergeProps(attrs, {
    class: cn(props.classNames?.root, attrs.class as string | undefined),
    style: props.styles?.root,
  }),
)
</script>

<template>
  <PrimitiveSortableRoot
    v-bind="rootBinding"
    :items="items"
    :axis="axis"
    :activation="activation"
    :disabled="disabled"
    :animation="animation"
    :can-drop="canDrop"
    @change="emit('change', $event)"
    @drag-start="emit('drag-start', $event)"
    @drag-move="emit('drag-move', $event)"
    @drag-over="emit('drag-over', $event)"
    @drop="emit('drop', $event)"
    @drag-end="emit('drag-end', $event)"
    @drag-cancel="emit('drag-cancel', $event)"
  >
    <template #default="{ items: currentItems }">
      <slot v-if="slots.rows" name="rows" :items="currentItems" />
      <template v-else-if="Array.isArray(currentItems)">
        <PrimitiveSortableItem
          v-for="(id, index) in currentItems"
          :key="id"
          :id="id"
          :class="classNames?.item"
          :style="styles?.item"
        >
          <slot :id="id" :index="index">{{ id }}</slot>
        </PrimitiveSortableItem>
      </template>
      <template v-else>
        <PrimitiveSortableRegion
          v-for="region in resolveSortableRegions(regions, currentItems)"
          :key="region.containerId"
          :container-id="region.containerId"
          :class="classNames?.region"
          :style="styles?.region"
        >
          <span v-if="region.label" :class="classNames?.regionLabel" :style="styles?.regionLabel">
            {{ region.label }}
          </span>
          <PrimitiveSortableItem
            v-for="(id, index) in sortableRegionRows(currentItems, region.containerId)"
            :key="id"
            :id="id"
            :container-id="region.containerId"
            :class="classNames?.item"
            :style="styles?.item"
          >
            <slot :id="id" :index="index">{{ id }}</slot>
          </PrimitiveSortableItem>
        </PrimitiveSortableRegion>
      </template>
      <PrimitiveSortableOverlay
        v-if="overlay"
        :class="classNames?.overlay ?? classNames?.item"
        :style="styles?.overlay ?? styles?.item"
      >
        <template #default="{ activeId }">
          <slot :id="activeId" :index="findSortableIndex(currentItems, activeId)">{{
            activeId
          }}</slot>
        </template>
      </PrimitiveSortableOverlay>
    </template>
  </PrimitiveSortableRoot>
</template>
