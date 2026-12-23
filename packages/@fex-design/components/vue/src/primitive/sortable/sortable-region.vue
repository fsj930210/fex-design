<script setup lang="ts">
import { computed, mergeProps, useAttrs } from 'vue'
import { useSortableContext } from './context'

defineOptions({ name: 'SortableRegion', inheritAttrs: false })

const props = defineProps<{
  /** 该区域在 items 里的容器 id。 */
  containerId: string
  class?: string | undefined
}>()

const attrs = useAttrs()
const sortable = useSortableContext()

// core 的容器 props 带 data-slot="sortable"，Region 改为自己的 slot 名。
const binding = computed(() =>
  mergeProps(attrs, sortable.getContainerProps(props.containerId), {
    'data-slot': 'sortable-region',
    class: props.class,
  }),
)
</script>

<template>
  <!-- 额外排序区域：同一个 Root 下可以有多个容器，跨容器拖拽由 core 处理。 -->
  <div v-bind="binding">
    <slot />
  </div>
</template>
