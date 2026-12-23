<script setup lang="ts">
import {
  sortableDemoBoard,
  sortableDemoClassNames as classNames,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable, type SortableItems } from '@fex-design/vue/ui/sortable'
import { ref } from 'vue'

const items = ref<Record<string, string[]>>({ ...sortableDemoBoard })

function onChange(next: SortableItems) {
  items.value = next as Record<string, string[]>
}
</script>

<template>
  <div :class="classNames.stack">
    <!-- 一个 Root 下多个区域：跨容器拖拽由 core 统一处理，变更一次性给完整 items。 -->
    <Sortable
      :items="items"
      :regions="[
        { containerId: 'todo', label: '待办' },
        { containerId: 'done', label: '已完成' },
      ]"
      :class="classNames.board"
      :class-names="{
        item: classNames.row,
        region: classNames.column,
        regionLabel: classNames.columnTitle,
      }"
      @change="onChange"
    />
    <p :class="classNames.feedback">
      待办 {{ items.todo?.length ?? 0 }} 项 / 已完成 {{ items.done?.length ?? 0 }} 项
    </p>
  </div>
</template>
