<script setup lang="ts" generic="TFeatures extends TableFeatures, TData extends RowData">
import type { ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import type { Column, RowData, Table, TableFeatures } from '@tanstack/vue-table'
import { computed } from 'vue'
import { RenderValue } from './helpers/render-value'
import {
  defaultColumnMenuActions,
  type TableColumnMenuAction,
  type TableColumnMenuActionContext,
  type TableColumnMenuActionKey,
} from './table-column-menu-actions'
import type { TableColumnMenuItem } from './table-column-menu-content.types'

defineOptions({ name: 'TableColumnMenuContent' })

const props = defineProps<{
  column: Column<TFeatures, TData>
  table: Table<TFeatures, TData>
  items?: readonly TableColumnMenuItem<TFeatures, TData>[] | undefined
  strategies?: Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>> | undefined
  onAutosizeColumn?:
    | ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void)
    | undefined
  onAutosizeAll?: ((table: Table<TFeatures, TData>) => void) | undefined
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}>()

const ctx = computed<TableColumnMenuActionContext<TFeatures, TData>>(() => ({
  column: props.column,
  table: props.table,
  onAutosizeColumn: props.onAutosizeColumn,
  onAutosizeAll: props.onAutosizeAll,
  autoSizeOptions: props.autoSizeOptions,
}))

const resolvedActions = computed(() => {
  const items =
    props.items ?? (Object.keys(defaultColumnMenuActions) as TableColumnMenuActionKey[])
  return items.flatMap((item) => {
    const action: TableColumnMenuAction<any, any> | undefined =
      typeof item === 'string'
        ? (props.strategies?.[item] ??
          defaultColumnMenuActions[item as TableColumnMenuActionKey])
        : item
    return action ? [action] : []
  })
})
</script>

<template>
  <!-- 通用菜单内容：只做「解析策略 → 渲染」，不含任何 if (item === ...) 分发。
      放在 DropdownContent（点击触发）或 ContextMenuContent（右键）下都能工作——两者提供同一套 MenuContext。 -->
  <template v-for="action in resolvedActions" :key="action.key">
    <RenderValue :value="action.render(ctx)" />
  </template>
</template>
