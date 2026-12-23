<script setup lang="ts">
import { tableBodyClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { useAttrs, type ClassValue } from 'vue'

defineOptions({ name: 'TableBody', inheritAttrs: false })
const attrs = useAttrs()

function restAttrs(): Record<string, unknown> {
  const { class: _class, ...rest } = attrs
  return rest
}
</script>

<template>
  <tbody
    data-slot="table-body"
    v-bind="restAttrs()"
    :class="cn(tableBodyClassName, attrs.class as ClassValue)"
  >
    <slot />
  </tbody>
</template>
