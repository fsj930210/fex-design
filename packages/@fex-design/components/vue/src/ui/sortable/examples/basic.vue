<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import {
  Sortable,
  type SortableDragCancelEvent,
  type SortableDragStartEvent,
  type SortableItems,
} from '@fex-design/vue/ui/sortable'
import { ref } from 'vue'

const items = ref<string[]>([...sortableDemoIds])
const hint = ref(sortableDemoInitialHint)

function onChange(next: SortableItems) {
  items.value = next as string[]
  hint.value = `当前顺序：${items.value.join('、')}`
}

function onDragStart(event: SortableDragStartEvent<SortableItems>) {
  hint.value = `正在拖动「${event.active.id}」`
}

function onDragCancel(event: SortableDragCancelEvent<SortableItems>) {
  hint.value = `已取消拖拽（${event.reason}）`
}
</script>

<template>
  <div :class="classNames.stack">
    <Sortable
      :items="items"
      :class-names="{ item: classNames.row }"
      @change="onChange"
      @drag-start="onDragStart"
      @drag-cancel="onDragCancel"
    />
    <p :class="classNames.feedback">{{ hint }}</p>
  </div>
</template>
