<script setup lang="ts">
import PrimitiveBadgeRibbon from '@fex-design/vue/primitive/badge/badge-ribbon.vue'
import PrimitiveBadgeRibbonContainer from '@fex-design/vue/primitive/badge/badge-ribbon-container.vue'
import PrimitiveBadgeRibbonContent from '@fex-design/vue/primitive/badge/badge-ribbon-content.vue'
import type { BadgeRibbonOptions } from '@fex-design/core'
import { computed } from 'vue'

defineOptions({ name: 'BadgeRibbon' })
const props = defineProps<BadgeRibbonOptions & { text?: string; class?: string }>()
const ribbonProps = computed(() => ({
  ...(props.color !== undefined ? { color: props.color } : {}),
  ...(props.placement !== undefined ? { placement: props.placement } : {}),
}))
</script>

<template>
  <PrimitiveBadgeRibbonContainer :class="props.class">
    <PrimitiveBadgeRibbonContent><slot /></PrimitiveBadgeRibbonContent>
    <PrimitiveBadgeRibbon v-bind="ribbonProps"
      >{{ props.text }}<slot name="text"
    /></PrimitiveBadgeRibbon>
  </PrimitiveBadgeRibbonContainer>
</template>
