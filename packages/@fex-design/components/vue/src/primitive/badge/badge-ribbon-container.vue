<script setup lang="ts">
import { badgeRibbonRootClassName } from '@fex-design/components-styles/badge'
import { cn } from '@fex-design/utils'
import { useAttrs } from 'vue'
defineOptions({ name: 'BadgeRibbonContainer', inheritAttrs: false })
const attrs = useAttrs()
</script>
<template>
  <div
    v-bind="attrs"
    data-slot="badge-ribbon-root"
    :class="cn(badgeRibbonRootClassName, attrs.class)"
  >
    <slot />
  </div>
</template>
