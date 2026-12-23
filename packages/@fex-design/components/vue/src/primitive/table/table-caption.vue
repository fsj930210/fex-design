<script setup lang="ts">
import { tableCaptionClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { useAttrs, type ClassValue } from 'vue'

defineOptions({ name: 'TableCaption', inheritAttrs: false })
const attrs = useAttrs()

function restAttrs(): Record<string, unknown> {
  const { class: _class, ...rest } = attrs
  return rest
}
</script>

<template>
  <caption
    data-slot="table-caption"
    v-bind="restAttrs()"
    :class="cn(tableCaptionClassName, attrs.class as ClassValue)"
  >
    <slot />
  </caption>
</template>
