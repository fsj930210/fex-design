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

const vertical = ref<string[]>([...sortableDemoIds])
const horizontal = ref<string[]>(sortableDemoIds.slice(0, 3))
const ids = (value: SortableItems) => value as string[]

function onChange(target: 'vertical' | 'horizontal', next: SortableItems) {
  const list = next as string[]
  if (target === 'vertical') vertical.value = list
  else horizontal.value = list
}
</script>

<template>
  <div :class="classNames.stack">
    <section class="grid gap-2">
      <span :class="classNames.columnTitle">纵向（默认）：按 Y 轴判断换位</span>
      <SortableRoot
        :items="vertical"
        :class="classNames.list"
        @change="onChange('vertical', $event)"
      >
        <template #default="{ items: previewItems }">
          <SortableItem v-for="id in ids(previewItems)" :key="id" :id="id" :class="classNames.row">
            {{ id }}
          </SortableItem>
          <SortableOverlay :class="classNames.row">
            <template #default="{ activeId }">{{ activeId }}</template>
          </SortableOverlay>
        </template>
      </SortableRoot>
    </section>
    <section class="grid gap-2">
      <span :class="classNames.columnTitle">横向：按 X 轴判断换位</span>
      <SortableRoot
        :items="horizontal"
        axis="x"
        :class="classNames.axis"
        @change="onChange('horizontal', $event)"
      >
        <template #default="{ items: previewItems }">
          <SortableItem
            v-for="id in ids(previewItems)"
            :key="id"
            :id="id"
            :class="cn(classNames.row, classNames.axisItem)"
          >
            {{ id }}
          </SortableItem>
          <SortableOverlay :class="cn(classNames.row, classNames.axisItem)">
            <template #default="{ activeId }">{{ activeId }}</template>
          </SortableOverlay>
        </template>
      </SortableRoot>
    </section>
  </div>
</template>
