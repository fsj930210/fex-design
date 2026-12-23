<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoCssVariables,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/vue/primitive/button'
import {
  SortableItem,
  SortableOverlay,
  SortableRoot,
  type SortableItems,
} from '@fex-design/vue/primitive/sortable'
import { ref } from 'vue'

const items = ref<string[]>([...sortableDemoIds])
const indigo = ref(false)
const ids = (value: SortableItems) => value as string[]

function onChange(next: SortableItems) {
  items.value = next as string[]
}
</script>

<template>
  <div :class="classNames.stack">
    <div :class="classNames.presetRow">
      <Button variant="outlined" @click="indigo = !indigo"
        >切换为{{ indigo ? '紫色' : '靛蓝' }}主题</Button
      >
      <span :class="classNames.presetValue">
        当前：{{ indigo ? '靛蓝' : '紫色' }}；变量从 Root 继承到 Item 与 Overlay。
      </span>
    </div>
    <SortableRoot
      :items="items"
      :style="sortableDemoCssVariables[indigo ? 'indigo' : 'violet']"
      @change="onChange"
    >
      <template #default="{ items: previewItems }">
        <SortableItem v-for="id in ids(previewItems)" :key="id" :id="id" :class="classNames.row">
          {{ id }}
        </SortableItem>
        <!-- 浮层留在 Root 内，所以和 Item 拿到的是同一组变量。 -->
        <SortableOverlay :class="classNames.row">
          <template #default="{ activeId }">{{ activeId }}</template>
        </SortableOverlay>
      </template>
    </SortableRoot>
    <p :class="classNames.feedback">拖动任一项，变量统一改变背景、边框、圆角与文字颜色。</p>
  </div>
</template>
