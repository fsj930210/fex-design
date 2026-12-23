<script setup lang="ts">
import { tableFooterClassName, tableFooterStickyClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { useAttrs, type ClassValue } from 'vue'

defineOptions({ name: 'TableFooter', inheritAttrs: false })
const props = withDefaults(defineProps<{ sticky?: boolean }>(), { sticky: false })
const attrs = useAttrs()

function restAttrs(): Record<string, unknown> {
  const { class: _class, ...rest } = attrs
  return rest
}
</script>

<template>
  <tfoot
    data-slot="table-footer"
    v-bind="restAttrs()"
    :class="
      cn(tableFooterClassName, props.sticky && tableFooterStickyClassName, attrs.class as ClassValue)
    "
  >
    <slot />
  </tfoot>
</template>
