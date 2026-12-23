<script setup lang="ts">
import { useAttrs } from 'vue'
defineOptions({ name: 'BadgeContent', inheritAttrs: false })
const attrs = useAttrs()
</script>
<template>
  <span v-bind="attrs" data-slot="badge-content" :class="attrs.class" />
</template>
