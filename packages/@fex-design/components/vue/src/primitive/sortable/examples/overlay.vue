<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableItem,
  SortableOverlay,
  SortableRoot,
  type SortableItems,
} from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import { ref } from 'vue'

const items = ref<string[]>([...sortableDemoIds])
const ids = (value: SortableItems) => value as string[]

function onChange(next: SortableItems) {
  items.value = next as string[]
}
</script>

<template>
  <div :class="classNames.stack">
    <SortableRoot :items="items" @change="onChange">
      <template #default="{ items: previewItems }">
        <SortableItem v-for="id in ids(previewItems)" :key="id" :id="id" :class="classNames.row">
          {{ id }}
        </SortableItem>
        <!-- 浮层留在 Root 内继承行样式与 CSS 变量；这里只额外加重阴影与描边。 -->
        <SortableOverlay :class="cn(classNames.row, classNames.overlayLift)">
          <template #default="{ activeId }">{{ activeId }}</template>
        </SortableOverlay>
      </template>
    </SortableRoot>
    <p :class="classNames.feedback">浮层复用行内容与行样式，只把阴影和描边加重一档</p>
  </div>
</template>
