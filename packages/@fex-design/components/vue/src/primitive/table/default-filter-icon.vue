<script setup lang="ts">
import { FunnelIcon } from '@fex-design/vue/icons/funnel'
import { cn } from '@fex-design/utils'

defineOptions({ name: 'TableDefaultFilterIcon' })

const props = withDefaults(defineProps<{ active?: boolean }>(), { active: false })
</script>

<template>
  <!--
    Default funnel glyph for a filter control. A filtered column has to read at a glance, but this
    theme's `primary` is a neutral ink nearly identical to `foreground`, so tinting the stroke alone
    is invisible. Filling the same funnel silhouette reads instantly in both themes.
  -->
  <FunnelIcon :class="cn('size-3.5', props.active && 'fill-current')" aria-hidden="true" />
</template>
