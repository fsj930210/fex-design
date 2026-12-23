<script setup lang="ts">
import { sortableOverlayClassName } from '@fex-design/components-styles/sortable'
import { cn } from '@fex-design/utils'
import { computed, useAttrs, type StyleValue } from 'vue'
import { useSortableContext } from './context'

defineOptions({ name: 'SortableOverlay', inheritAttrs: false })

const props = defineProps<{ to?: string | HTMLElement | undefined; class?: string | undefined }>()

// 默认就地渲染：浮层必须和 item 处在同一条 CSS 继承链上，否则 Root 上设置的
// CSS 变量与主题在浮层里拿不到。传 to 才 Teleport 到指定节点。

const attrs = useAttrs()
const sortable = useSortableContext()
// 用户 style 在前，core 的定位几何在后；浮层位置始终以 core 为准。
const overlayStyle = computed(() => [
  attrs.style as StyleValue | undefined,
  sortable.getOverlayStyle(),
])
</script>

<template>
  <!-- 没指定 to 时 Teleport 关闭，浮层留在 Root 内继承变量与主题。 -->
  <Teleport :to="props.to" :disabled="!props.to">
    <div
      v-if="sortable.snapshot.value.activeId"
      v-bind="attrs"
      data-slot="sortable-overlay"
      data-sortable-overlay=""
      :class="cn(sortableOverlayClassName, props.class)"
      :style="overlayStyle"
    >
      <slot :active-id="sortable.snapshot.value.activeId" :style="overlayStyle" />
    </div>
  </Teleport>
</template>
