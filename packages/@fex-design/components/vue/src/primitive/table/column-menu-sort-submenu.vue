<script setup lang="ts">
import type { Column } from '@tanstack/vue-table'
import { menuItemLabelClassName } from '@fex-design/components-styles/menu'
import { ArrowDownIcon } from '@fex-design/vue/icons/arrow-down'
import { ArrowUpIcon } from '@fex-design/vue/icons/arrow-up'
import { CheckIcon } from '@fex-design/vue/icons/check'
import { ChevronsUpDownIcon } from '@fex-design/vue/icons/chevrons-up-down'
import { computed } from 'vue'
import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from '../menu'

defineOptions({ name: 'TableColumnMenuSortSubMenu' })

const props = defineProps<{ column: Column<any, any> }>()
const api = () => props.column as unknown as Record<string, any>

const sortOptions = [
  { value: 'none', label: 'No sort', Icon: ChevronsUpDownIcon },
  { value: 'asc', label: 'Ascending', Icon: ArrowUpIcon },
  { value: 'desc', label: 'Descending', Icon: ArrowDownIcon },
] as const

const canSort = computed(() => Boolean(api().getCanSort?.()))
const sorted = computed<false | 'asc' | 'desc'>(() => api().getIsSorted?.() ?? false)
const current = computed(() => sorted.value || 'none')
const triggerIcon = computed(
  () => sortOptions.find((option) => option.value === current.value)?.Icon ?? ChevronsUpDownIcon,
)

function select(value: 'none' | 'asc' | 'desc') {
  if (value === 'none') api().clearSorting?.()
  else api().toggleSorting?.(value === 'desc')
}
</script>

<template>
  <SubMenu value="sort">
    <SubMenuTrigger :disabled="!canSort">
      <component
        :is="triggerIcon"
        class="size-4 shrink-0"
        aria-hidden="true"
      />
      <span :class="menuItemLabelClassName">Sort</span>
    </SubMenuTrigger>
    <SubMenuContent>
      <MenuItem
        v-for="option in sortOptions"
        :key="option.value"
        :value="`sort-${option.value}`"
        :disabled="!canSort || option.value === current"
        @click="select(option.value)"
      >
        <component
          :is="option.Icon"
          class="size-4 shrink-0"
          aria-hidden="true"
        />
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
