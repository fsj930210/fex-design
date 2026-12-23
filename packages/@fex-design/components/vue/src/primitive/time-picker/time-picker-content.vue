<script setup lang="ts">
import { computed, inject, useAttrs, normalizeClass } from 'vue'
import { getTimePickerDirection } from '@fex-design/core/time-picker/scroll'
import { popoverKey } from '../popover/context'
import { cn } from '@fex-design/utils'
import { PopoverContent } from '../popover'
import { timePickerContextKey } from './context'
defineOptions({ name: 'TimePickerContent', inheritAttrs: false })
const attrs = useAttrs()
const context = inject(timePickerContextKey, null)
const inheritedPopover = inject(popoverKey, null)
const popover = computed(() =>
  context?.parentPopover !== inheritedPopover ? inheritedPopover : null,
)
const dir = computed(
  () => attrs.dir ?? getTimePickerDirection(inheritedPopover?.triggerElement.value),
)
</script>
<template>
  <PopoverContent
    v-if="popover"
    v-bind="attrs"
    :dir="dir"
    :class="cn('overflow-hidden p-0', normalizeClass(attrs.class))"
    :style="[
      {
        width: 'var(--floating-reference-width)',
        maxWidth: 'var(--floating-available-width)',
        maxHeight: 'var(--floating-available-height)',
      },
      attrs.style,
    ]"
  >
    <slot />
  </PopoverContent>
  <div
    v-else
    v-bind="attrs"
    :dir="dir"
    :class="cn('overflow-hidden p-0', normalizeClass(attrs.class))"
    :style="attrs.style"
  >
    <slot />
  </div>
</template>
