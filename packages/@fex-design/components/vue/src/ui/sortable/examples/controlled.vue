<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/vue/ui/button'
import {
  Sortable,
  type SortableDragCancelEvent,
  type SortableDragEndEvent,
  type SortableDragOverEvent,
  type SortableDragStartEvent,
  type SortableDropEvent,
  type SortableItems,
} from '@fex-design/vue/ui/sortable'
import { ref } from 'vue'

const items = ref<string[]>([...sortableDemoIds])
const events = ref<Array<{ key: number; text: string }>>([])
let sequence = 0

function push(text: string) {
  sequence += 1
  events.value = [{ key: sequence, text }, ...events.value].slice(0, 4)
}

function onChange(next: SortableItems) {
  items.value = next as string[]
  push(`change → ${items.value.join('、')}`)
}

function onDragStart(event: SortableDragStartEvent<SortableItems>) {
  push(`dragStart → ${event.active.id}`)
}

function onDragOver(event: SortableDragOverEvent<SortableItems>) {
  push(`dragOver → ${event.over ? event.over.id : '无'}`)
}

function onDrop(event: SortableDropEvent<SortableItems>) {
  push(`drop → ${event.over.id}`)
}

function onDragEnd(event: SortableDragEndEvent<SortableItems>) {
  push(`dragEnd → dropped=${event.dropped}`)
}

function onDragCancel(event: SortableDragCancelEvent<SortableItems>) {
  push(`dragCancel → ${event.reason}`)
}

function reset() {
  items.value = [...sortableDemoIds]
}

function reverse() {
  items.value = [...items.value].reverse()
}
</script>

<template>
  <div :class="classNames.stack">
    <div class="flex flex-wrap items-center gap-2">
      <Button variant="outlined" @click="reset">重置顺序</Button>
      <Button variant="outlined" @click="reverse">外部逆序</Button>
      <span :class="classNames.feedback">外部顺序：{{ items.join('、') }}</span>
    </div>
    <Sortable
      :items="items"
      :class-names="{ item: classNames.row }"
      @change="onChange"
      @drag-start="onDragStart"
      @drag-over="onDragOver"
      @drop="onDrop"
      @drag-end="onDragEnd"
      @drag-cancel="onDragCancel"
    />
    <ul :class="classNames.feedback">
      <li v-if="events.length === 0">尚未发生拖拽事件</li>
      <li v-for="event in events" :key="event.key">{{ event.text }}</li>
    </ul>
  </div>
</template>
