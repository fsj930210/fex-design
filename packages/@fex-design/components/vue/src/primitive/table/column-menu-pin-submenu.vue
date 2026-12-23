<script setup lang="ts">
import type { Column } from '@tanstack/vue-table'
import { menuItemLabelClassName } from '@fex-design/components-styles/menu'
import { CheckIcon } from '@fex-design/vue/icons/check'
import { PinIcon } from '@fex-design/vue/icons/pin'
import { computed } from 'vue'
import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from '../menu'

defineOptions({ name: 'TableColumnMenuPinSubMenu' })

const props = defineProps<{ column: Column<any, any> }>()
const api = () => props.column as unknown as Record<string, any>

const pinOptions = [
  { value: 'none', label: 'No Pin' },
  { value: 'start', label: 'Pin Left' },
  { value: 'end', label: 'Pin Right' },
] as const

const canPin = computed(() => Boolean(api().getCanPin?.()))
const current = computed(() => api().getIsPinned?.() || 'none')

function pin(value: 'none' | 'start' | 'end') {
  api().pin?.(value === 'none' ? false : value)
}
</script>

<template>
  <SubMenu value="pin">
    <SubMenuTrigger :disabled="!canPin">
      <PinIcon class="size-4 shrink-0" aria-hidden="true" />
      <span :class="menuItemLabelClassName">Pin column</span>
    </SubMenuTrigger>
    <SubMenuContent>
      <MenuItem
        v-for="option in pinOptions"
        :key="option.value"
        :value="`pin-${option.value}`"
        :disabled="!canPin || option.value === current"
        @click="pin(option.value)"
      >
        <span :class="menuItemLabelClassName">{{ option.label }}</span>
        <CheckIcon
          v-if="option.value === current"
          class="size-4 shrink-0"
          aria-hidden="true"
        />
      </MenuItem>
    </SubMenuContent>
  </SubMenu>
</template>
