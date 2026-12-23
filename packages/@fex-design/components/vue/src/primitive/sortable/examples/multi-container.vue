<script setup lang="ts">
import {
  sortableDemoBoard,
  sortableDemoClassNames as classNames,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableOverlay,
  SortableRegion,
  SortableRoot,
  type SortableItems,
} from '@fex-design/vue/primitive/sortable'
import { ref } from 'vue'

const columns = [
  { containerId: 'todo', title: '待办' },
  { containerId: 'done', title: '已完成' },
]

const items = ref<Record<string, string[]>>({ ...sortableDemoBoard })
const board = (value: SortableItems) => value as Record<string, string[]>

function onChange(next: SortableItems) {
  items.value = next as Record<string, string[]>
}
</script>

<template>
  <div :class="classNames.stack">
    <!-- 一个 Root 下多个 Region：跨容器拖拽由 core 统一处理，变更一次性给完整 items。 -->
    <SortableRoot :items="items" :class="classNames.board" @change="onChange">
      <template #default="{ items: previewItems }">
        <SortableRegion
          v-for="column in columns"
          :key="column.containerId"
          :container-id="column.containerId"
          :class="classNames.column"
        >
          <span :class="classNames.columnTitle">{{ column.title }}</span>
          <SortableItem
            v-for="id in board(previewItems)[column.containerId]"
            :key="id"
            :id="id"
            :container-id="column.containerId"
            :class="classNames.row"
          >
            {{ id }}
          </SortableItem>
        </SortableRegion>
        <SortableOverlay :class="classNames.row">
          <template #default="{ activeId }">{{ activeId }}</template>
        </SortableOverlay>
      </template>
    </SortableRoot>
    <p :class="classNames.feedback">
      待办 {{ items.todo?.length ?? 0 }} 项 / 已完成 {{ items.done?.length ?? 0 }} 项
    </p>
  </div>
</template>
