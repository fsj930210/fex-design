<script setup lang="ts">
import {
  sortableCustomRenderClassNames as ui,
  sortableDemoIds,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable, type SortableItems } from '@fex-design/vue/ui/sortable'
import { ref } from 'vue'
import { TaskCard } from './custom-render-parts'

const items = ref<string[]>([...sortableDemoIds])

function onChange(next: SortableItems) {
  items.value = next as string[]
}
</script>

<template>
  <div :class="ui.stack">
    <Sortable
      :items="items"
      :class="ui.list"
      :class-names="{ item: ui.itemShell }"
      @change="onChange"
    >
      <!-- 已有 UI 零改造接入：卡片组件直接放进行内容，排序能力由 Sortable 包在外壳上 -->
      <template #default="{ id, index }">
        <TaskCard :id="id" :index="index + 1" />
      </template>
    </Sortable>
    <p :class="ui.feedback">拖动卡片调整发布顺序：{{ sortableDemoTitles(items) }}</p>
  </div>
</template>
