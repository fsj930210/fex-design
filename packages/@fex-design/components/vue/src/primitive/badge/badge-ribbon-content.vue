<script setup lang="ts">
import { useAttrs } from 'vue'
defineOptions({ name: 'BadgeRibbonContent', inheritAttrs: false })
const attrs = useAttrs()
</script>
<template>
  <div v-bind="attrs" data-slot="badge-ribbon-content" :class="attrs.class">
    <slot />
  </div>
</template>
