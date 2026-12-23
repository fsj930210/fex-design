<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Sortable, type SortableItems } from '@fex-design/vue/ui/sortable'
import { cn } from '@fex-design/utils'
import { ref } from 'vue'

const vertical = ref<string[]>([...sortableDemoIds])
const horizontal = ref<string[]>(sortableDemoIds.slice(0, 3))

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
      <Sortable
        :items="vertical"
        :class="classNames.list"
        :class-names="{ item: classNames.row }"
        @change="onChange('vertical', $event)"
      />
    </section>
    <section class="grid gap-2">
      <span :class="classNames.columnTitle">横向：按 X 轴判断换位</span>
      <Sortable
        :items="horizontal"
        axis="x"
        :class="classNames.axis"
        :class-names="{ item: cn(classNames.row, classNames.axisItem) }"
        @change="onChange('horizontal', $event)"
      />
    </section>
  </div>
</template>
