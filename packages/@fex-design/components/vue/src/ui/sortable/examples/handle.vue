<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoHandleSlot,
  sortableDemoIds,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { GripVerticalIcon } from '@fex-design/vue/icons/grip-vertical'
import { Sortable, SortableHandle, type SortableItems } from '@fex-design/vue/ui/sortable'
import { cn } from '@fex-design/utils'
import { ref } from 'vue'

/**
 * 行内容：把手在行首 / 行中 / 行尾完全由这段排版决定。
 * 组件不知道把手在哪，所以同一个列表里三种位置可以同时存在。
 */
const slotOf = (id: string) => sortableDemoHandleSlot(id)
const titleOf = (id: string) => sortableDemoRow(id).title
const metaOf = (id: string) => sortableDemoRow(id).meta

const items = ref<string[]>([...sortableDemoIds])

function onChange(next: SortableItems) {
  items.value = next as string[]
}
</script>

<template>
  <div :class="classNames.stack">
    <!-- activation 是允许集合：只写 handle 时，item 其他位置不响应拖拽。 -->
    <Sortable
      :items="items"
      :activation="['handle']"
      :class-names="{
        item: cn(classNames.row, classNames.handleRow),
        handle: classNames.handle,
      }"
      @change="onChange"
    >
      <!-- 行与浮层共用同一段插槽内容，把手位置也就不会两边不一致 -->
      <template #default="{ id }">
        <template v-if="slotOf(id) === 'start'">
          <SortableHandle :aria-label="`拖动 ${titleOf(id)} 调整顺序`">
            <GripVerticalIcon class="size-4" />
          </SortableHandle>
          <span :class="classNames.rowTitle">{{ titleOf(id) }}</span>
          <span :class="classNames.rowSpacer" />
          <span :class="classNames.rowMeta">{{ metaOf(id) }}</span>
        </template>
        <template v-else-if="slotOf(id) === 'middle'">
          <span :class="classNames.rowTitle">{{ titleOf(id) }}</span>
          <span :class="classNames.rowSpacer" />
          <SortableHandle :aria-label="`拖动 ${titleOf(id)} 调整顺序`">
            <GripVerticalIcon class="size-4" />
          </SortableHandle>
          <span :class="classNames.rowSpacer" />
          <span :class="classNames.rowMeta">{{ metaOf(id) }}</span>
        </template>
        <template v-else>
          <span :class="classNames.rowTitle">{{ titleOf(id) }}</span>
          <span :class="classNames.rowSpacer" />
          <span :class="classNames.rowMeta">{{ metaOf(id) }}</span>
          <SortableHandle :aria-label="`拖动 ${titleOf(id)} 调整顺序`">
            <GripVerticalIcon class="size-4" />
          </SortableHandle>
        </template>
      </template>
    </Sortable>
    <p :class="classNames.feedback">只有把手可以拖拽，顺序：{{ items.join('、') }}</p>
  </div>
</template>
