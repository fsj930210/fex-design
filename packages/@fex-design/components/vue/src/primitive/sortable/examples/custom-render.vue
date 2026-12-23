<script setup lang="ts">
import {
  sortableCustomRenderClassNames as ui,
  sortableDemoIds,
  sortableDemoTitles,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableOverlay,
  SortableRoot,
  type SortableItems,
} from '@fex-design/vue/primitive/sortable'
import { ref } from 'vue'
import { TaskCard } from './custom-render-parts'

const items = ref<string[]>([...sortableDemoIds])
const ids = (value: SortableItems) => value as string[]

function onChange(next: SortableItems) {
  items.value = next as string[]
}
</script>

<template>
  <div :class="ui.stack">
    <SortableRoot :items="items" :class="ui.list" @change="onChange">
      <template #default="{ items: previewItems }">
        <!-- Item 只提供能力，已有卡片组件零改造接入 -->
        <SortableItem
          v-for="(id, index) in ids(previewItems)"
          :key="id"
          :id="id"
          :class="ui.itemShell"
        >
          <TaskCard :id="id" :index="index + 1" />
        </SortableItem>
        <!-- 浮层沿用 itemShell 这层透明外壳，里面的卡片和行里是同一个组件 -->
        <SortableOverlay :class="ui.itemShell">
          <template #default="{ activeId }">
            <TaskCard :id="activeId" :index="items.indexOf(String(activeId)) + 1" />
          </template>
        </SortableOverlay>
      </template>
    </SortableRoot>
    <p :class="ui.feedback">拖动卡片调整发布顺序：{{ sortableDemoTitles(items) }}</p>
  </div>
</template>
