<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import { Button } from '@fex-design/vue/primitive/button'
import { arrayMove, useSortable, type SortableItems } from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import { ref, type StyleValue } from 'vue'

const items = ref<string[]>([...sortableDemoIds])
const ids = (value: SortableItems) => value as string[]

// 只用逻辑入口手写 DOM：不引入任何 Sortable 部件。
const sortable = useSortable(() => ({
  items: items.value,
  onChange: (next) => {
    items.value = next as string[]
  },
}))

const styleOf = (id: string) => sortable.getItemStyle(id) as StyleValue

function shiftFirst() {
  items.value = arrayMove(items.value, 0, items.value.length - 1)
}
</script>

<template>
  <div :class="classNames.stack">
    <div v-bind="sortable.getContainerProps()" :class="classNames.list">
      <div
        v-for="id in ids(sortable.previewItems.value)"
        :key="id"
        v-bind="sortable.getItemProps(id)"
        :class="cn(sortableItemClassName, classNames.row)"
        :style="styleOf(id)"
        :data-active="sortable.getItemState(id).active || undefined"
      >
        <span :class="classNames.rowTitle">{{ sortableDemoRow(id).title }}</span>
        <span :class="classNames.rowMeta">{{ sortableDemoRow(id).meta }}</span>
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <Button variant="outlined" @click="shiftFirst">arrayMove(0 → 末位)</Button>
      <span :class="classNames.feedback">
        activeId={{ sortable.activeId.value ?? 'null' }} / dragging={{ sortable.dragging.value }}
      </span>
    </div>
  </div>
</template>
