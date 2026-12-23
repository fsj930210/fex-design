<script setup lang="ts">
import {
  sortableDemoClassNames as classNames,
  sortableDemoCssVariables,
  sortableDemoIds,
} from '@fex-design/docs-shared/sortable-demo'
import { Button } from '@fex-design/vue/ui/button'
import { Sortable, type SortableItems } from '@fex-design/vue/ui/sortable'
import { ref } from 'vue'

const items = ref<string[]>([...sortableDemoIds])
const indigo = ref(false)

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
    <Sortable
      :items="items"
      :style="sortableDemoCssVariables[indigo ? 'indigo' : 'violet']"
      :class-names="{ item: classNames.row }"
      @change="onChange"
    />
    <p :class="classNames.feedback">拖动任一项，变量统一改变背景、边框、圆角与文字颜色。</p>
  </div>
</template>
