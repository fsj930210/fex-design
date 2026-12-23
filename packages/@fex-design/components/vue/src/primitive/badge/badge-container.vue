<script setup lang="ts">
import { badgeRootClassName } from '@fex-design/components-styles/badge'
import { cn } from '@fex-design/utils'
import { useAttrs } from 'vue'
defineOptions({ name: 'BadgeContainer', inheritAttrs: false })
const attrs = useAttrs()
</script>
<template>
  <span v-bind="attrs" data-slot="badge-root" :class="cn(badgeRootClassName, attrs.class)" />
</template>
