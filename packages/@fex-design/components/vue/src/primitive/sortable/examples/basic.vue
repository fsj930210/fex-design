<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoInitialHint,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableOverlay,
  SortableRoot,
  type SortableDragCancelEvent,
  type SortableDragStartEvent,
  type SortableItems,
} from '@fex-design/vue/primitive/sortable'
import { ref } from 'vue'

const items = ref<string[]>([...sortableDemoIds])
const hint = ref(sortableDemoInitialHint)

// 单容器场景的 items 就是 id 数组，这里收窄插槽给出的联合类型。
const ids = (value: SortableItems) => value as string[]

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
    <SortableRoot
      :items="items"
      @change="onChange"
      @drag-start="onDragStart"
      @drag-cancel="onDragCancel"
    >
      <template #default="{ items: previewItems }">
        <SortableItem v-for="id in ids(previewItems)" :key="id" :id="id" :class="classNames.row">{{
          id
        }}</SortableItem>
        <!-- 浮层与 Item 用同一份行样式：浮层是 item 的副本，样式共用一份才不会漂移。 -->
        <SortableOverlay :class="classNames.row">
          <template #default="{ activeId }">{{ activeId }}</template>
        </SortableOverlay>
      </template>
    </SortableRoot>
    <p :class="classNames.feedback">{{ hint }}</p>
  </div>
</template>
