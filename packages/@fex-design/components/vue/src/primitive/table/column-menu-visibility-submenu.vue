<script setup lang="ts">
import type { Table } from '@tanstack/vue-table'
import {
  canToggleVisibility,
  isColumnVisible,
  toggleColumnVisibility,
} from '@fex-design/core/table/column-visibility-model'
import { computed } from 'vue'
import { CheckboxControl, CheckboxIndicator, CheckboxRoot } from '../checkbox'
import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from '../menu'

defineOptions({ name: 'TableColumnMenuVisibilitySubMenu' })

const props = defineProps<{ table: Table<any, any> }>()
const columns = computed(() => props.table.getAllLeafColumns())
</script>

<template>
  <SubMenu value="visibility">
    <SubMenuTrigger>Choose columns</SubMenuTrigger>
    <SubMenuContent>
      <MenuItem
        v-for="entry in columns"
        :key="entry.id"
        :value="`visibility-${entry.id}`"
        :disabled="!canToggleVisibility(entry)"
        @click="toggleColumnVisibility(entry)"
      >
        <!-- 显隐子菜单里的勾选框：保留原有的不可交互 checkbox 结构。 -->
        <CheckboxRoot class="pointer-events-none">
          <CheckboxControl
            :checked="isColumnVisible(entry)"
            :tabindex="-1"
            aria-hidden="true"
            readonly
          />
          <CheckboxIndicator />
        </CheckboxRoot>
        <span class="truncate">{{ entry.id }}</span>
      </MenuItem>
    </SubMenuContent>
  </SubMenu>
</template>
