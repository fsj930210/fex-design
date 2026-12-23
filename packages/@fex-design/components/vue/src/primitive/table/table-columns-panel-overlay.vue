<script setup lang="ts">
import { sortableOverlayClassName } from '@fex-design/components-styles/sortable'
import { GripVerticalIcon } from '@fex-design/vue/icons/grip-vertical'
import { cn } from '@fex-design/utils'
import type { StyleValue } from 'vue'

defineOptions({ name: 'TableColumnsPanelOverlay' })

const props = defineProps<{ label: string; count?: string | undefined; style?: StyleValue }>()
</script>

<template>
  <!-- 拖拽跟随鼠标的浮层：portal 到 body，宽度取自 sortable 测得的活动行真实宽度。 -->
  <Teleport to="body">
    <div
      data-slot="table-columns-panel-overlay"
      :class="cn(sortableOverlayClassName, 'flex items-center gap-2 px-2 py-1.5 text-sm')"
      :style="[
        props.style,
        // overlayStyle 的宽高来自起拖时元素的矩形（core 以 pointerdown currentTarget 计），
        // 只有 20px；面板浮层是整行克隆，改成内容自适应宽度。
        { width: 'auto', height: 'auto' },
      ]"
    >
      <GripVerticalIcon class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span class="min-w-0 flex-1 truncate">{{ props.label }}</span>
      <span
        v-if="props.count"
        class="shrink-0 text-[10px] tabular-nums text-muted-foreground"
        >{{ props.count }}</span
      >
    </div>
  </Teleport>
</template>
