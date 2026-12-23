<script setup lang="ts">
import { tableHeaderClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { useAttrs, type ClassValue } from 'vue'

defineOptions({ name: 'TableHeader', inheritAttrs: false })
const attrs = useAttrs()

function restAttrs(): Record<string, unknown> {
  const { class: _class, ...rest } = attrs
  return rest
}
</script>

<template>
  <thead
    data-slot="table-header"
    v-bind="restAttrs()"
    :class="cn(tableHeaderClassName, attrs.class as ClassValue)"
  >
    <slot />
  </thead>
</template>
