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
import { HandleRowContent } from './handle-parts'

const items = ref<string[]>([...sortableDemoIds])
const ids = (value: SortableItems) => value as string[]

function onChange(next: SortableItems) {
  items.value = next as string[]
}
</script>

<template>
  <div :class="classNames.stack">
    <!-- activation 是允许集合：只写 handle 时，item 其他位置不响应拖拽。 -->
    <SortableRoot :items="items" :activation="['handle']" @change="onChange">
      <template #default="{ items: previewItems }">
        <SortableItem
          v-for="id in ids(previewItems)"
          :key="id"
          :id="id"
          :class="cn(classNames.row, classNames.handleRow)"
        >
          <HandleRowContent :id="id" />
        </SortableItem>
        <!-- 浮层复用同一段行内容与同一份行样式，改排版也不会和 item 脱节。 -->
        <SortableOverlay :class="cn(classNames.row, classNames.handleRow)">
          <template #default="{ activeId }">
            <HandleRowContent :id="activeId" />
          </template>
        </SortableOverlay>
      </template>
    </SortableRoot>
    <p :class="classNames.feedback">只有把手可以拖拽，顺序：{{ items.join('、') }}</p>
  </div>
</template>
