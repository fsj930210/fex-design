<script setup lang="ts">
import { MoreIcon } from '@fex-design/vue/icons/more'
import type { VNodeChild } from 'vue'
import { Button } from '../button'
import { RenderValue } from './helpers/render-value'

defineOptions({ name: 'TableColumnMenuMoreButton', inheritAttrs: false })

const props = defineProps<{ content?: VNodeChild }>()
</script>

<template>
  <Button
    v-bind="$attrs"
    type="button"
    variant="text"
    class="size-7 p-0"
    aria-label="Column actions"
  >
    <RenderValue v-if="props.content != null" :value="props.content" />
    <slot v-else>
      <MoreIcon class="size-4" aria-hidden="true" />
    </slot>
  </Button>
</template>
