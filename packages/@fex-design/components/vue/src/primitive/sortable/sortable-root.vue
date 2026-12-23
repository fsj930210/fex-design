<script setup lang="ts">
import { sortableClassName } from '@fex-design/components-styles/sortable'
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
import { cn } from '@fex-design/utils'
import { computed, mergeProps, provide, useAttrs } from 'vue'
import { sortableContextKey } from './context'
import { useSortable, type UseSortableOptions } from './use-sortable'

defineOptions({ name: 'SortableRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    items: SortableItems
    axis?: SortableAxis | undefined
    activation?: SortableActivation[] | undefined
    disabled?: boolean | SortableId[] | undefined
    animation?: SortableMotionOptions | undefined
    canDrop?: ((context: SortableDropContext<SortableItems>) => boolean) | undefined
    containerId?: string | undefined
    class?: string | undefined
  }>(),
  { containerId: 'default' },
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

// 插槽暴露预览顺序，调用方按它渲染即可获得拖拽中的实时顺序。
defineSlots<{ default?: (props: { items: SortableItems }) => unknown }>()

const attrs = useAttrs()

const createOptions = (): UseSortableOptions<SortableItems> => ({
  items: props.items,
  ...(props.axis === undefined ? {} : { axis: props.axis }),
  ...(props.activation === undefined ? {} : { activation: props.activation }),
  ...(props.disabled === undefined ? {} : { disabled: props.disabled }),
  ...(props.animation === undefined ? {} : { animation: props.animation }),
  ...(props.canDrop === undefined ? {} : { canDrop: props.canDrop }),
  onChange: (items) => emit('change', items),
  onDragStart: (event) => emit('drag-start', event),
  onDragMove: (event) => emit('drag-move', event),
  onDragOver: (event) => emit('drag-over', event),
  onDrop: (event) => emit('drop', event),
  onDragEnd: (event) => emit('drag-end', event),
  onDragCancel: (event) => emit('drag-cancel', event),
})

const sortable = useSortable(createOptions)
provide(sortableContextKey, sortable)

// 单个 v-bind：用户属性在前，core 的 ref/data 属性在后；class 由 cn 统一合并。
const binding = computed(() =>
  mergeProps(attrs, sortable.getContainerProps(props.containerId), {
    class: cn(sortableClassName, props.class),
  }),
)
</script>

<template>
  <div
    v-bind="binding"
    :data-sortable-activation="
      props.activation && !props.activation.includes('item') ? 'handle' : 'item'
    "
  >
    <slot :items="sortable.previewItems.value" />
  </div>
</template>
