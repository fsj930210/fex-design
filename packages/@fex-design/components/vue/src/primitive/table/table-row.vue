<script setup lang="ts">
import { tableRowClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { useAttrs, type ClassValue } from 'vue'

defineOptions({ name: 'TableRow', inheritAttrs: false })
const attrs = useAttrs()

function restAttrs(): Record<string, unknown> {
  const { class: _class, ...rest } = attrs
  return rest
}
</script>

<template>
  <tr
    data-slot="table-row"
    v-bind="restAttrs()"
    :class="cn(tableRowClassName, attrs.class as ClassValue)"
  >
    <slot />
  </tr>
</template>
