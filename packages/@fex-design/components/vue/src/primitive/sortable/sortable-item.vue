<script setup lang="ts">
import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import type { SortableId } from '@fex-design/core/sortable/types'
import { cn } from '@fex-design/utils'
import { computed, mergeProps, useAttrs, type StyleValue } from 'vue'
import { useSortableContext } from './context'

defineOptions({ name: 'SortableItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    id: SortableId
    containerId?: string | undefined
    class?: string | undefined
  }>(),
  { containerId: 'default' },
)

const attrs = useAttrs()
const sortable = useSortableContext()
const state = computed(() => sortable.getItemState(props.id))

// 插槽暴露当前项状态，便于自定义激活/拖拽中的视觉。
defineSlots<{
  default?: (props: { state: { active: boolean; dragging: boolean } }) => unknown
}>()

// 用户 style 在前，core 的几何/动画样式在后，后者优先。
const style = computed<StyleValue>(() => [
  attrs.style as StyleValue | undefined,
  sortable.getItemStyle(props.id) as StyleValue,
])
const binding = computed(() => {
  // style 已在上面按「用户在前、core 几何在后」合成，避免 attrs.style 被重复合并。
  const { style: _userStyle, ...forwardedAttrs } = attrs
  return mergeProps(forwardedAttrs, sortable.getItemProps(props.id, props.containerId), {
    class: cn(sortableItemClassName, props.class),
    style: style.value,
    'data-active': state.value.active || undefined,
    'data-dragging': state.value.dragging || undefined,
  })
})
</script>

<template>
  <div v-bind="binding">
    <slot :state="state" />
  </div>
</template>
