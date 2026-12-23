<script setup lang="ts" generic="TFeatures extends TableFeatures, TData extends RowData">
import type { DropdownRootOptions } from '@fex-design/core/dropdown/types'
import type { Column, RowData, Table, TableFeatures } from '@tanstack/vue-table'
import type { ComponentPublicInstance, VNodeChild } from 'vue'
import { DropdownContent, DropdownPortal, DropdownRoot, DropdownTrigger } from '../dropdown'
import { RenderValue } from './helpers/render-value'
import TableColumnMenuContent from './table-column-menu-content.vue'
import TableColumnMoreButton from './table-column-more-button.vue'
import type {
  TableColumnMenuAction,
  TableColumnMenuActionContext,
} from './table-column-menu-actions'
import type { TableColumnMenuItem } from './table-column-menu-content.types'

defineOptions({ name: 'TableColumnMenu' })

const props = withDefaults(
  defineProps<{
    column: Column<TFeatures, TData>
    table: Table<TFeatures, TData>
    disabled?: boolean
    trigger?: VNodeChild | ((props: Record<string, unknown>) => VNodeChild)
    items?: readonly TableColumnMenuItem<TFeatures, TData>[]
    strategies?: Partial<Record<string, TableColumnMenuAction<TFeatures, TData>>>
    onAutosizeColumn?:
      | ((column: Column<TFeatures, TData>, table: Table<TFeatures, TData>) => void)
      | undefined
    onAutosizeAll?: ((table: Table<TFeatures, TData>) => void) | undefined
    autoSizeOptions?: TableColumnMenuActionContext<TFeatures, TData>['autoSizeOptions']
    popoverProps?: DropdownRootOptions['popoverProps']
  }>(),
  { disabled: false },
)

defineSlots<{
  trigger(props: {
    props: Record<string, unknown>
    ref: ((element: Element | ComponentPublicInstance | null) => void) | undefined
    state: unknown
  }): unknown
  default(): unknown
}>()

function triggerProps(ctx: {
  props: Record<string, unknown>
  ref?: ((element: Element | ComponentPublicInstance | null) => void) | undefined
}) {
  return { ...ctx.props, ...(ctx.ref ? { ref: ctx.ref } : {}) }
}
</script>

<template>
  <DropdownRoot
    v-if="!props.disabled"
    :disabled="props.disabled"
    :popover-props="props.popoverProps"
  >
    <DropdownTrigger v-slot="ctx">
      <slot v-if="$slots.trigger" name="trigger" v-bind="ctx" />
      <RenderValue
        v-else-if="typeof props.trigger === 'function'"
        :value="props.trigger(triggerProps(ctx))"
      />
      <TableColumnMoreButton
        v-else-if="props.trigger != null"
        v-bind="ctx.props"
        :ref="ctx.ref"
        :content="props.trigger"
      />
      <TableColumnMoreButton v-else-if="$slots.default" v-bind="ctx.props" :ref="ctx.ref">
        <slot />
      </TableColumnMoreButton>
      <TableColumnMoreButton v-else v-bind="ctx.props" :ref="ctx.ref" />
    </DropdownTrigger>
    <DropdownPortal>
      <DropdownContent>
        <TableColumnMenuContent
          :column="props.column"
          :table="props.table"
          :items="props.items"
          :strategies="props.strategies"
          :on-autosize-column="props.onAutosizeColumn"
          :on-autosize-all="props.onAutosizeAll"
          :auto-size-options="props.autoSizeOptions"
        />
      </DropdownContent>
    </DropdownPortal>
  </DropdownRoot>
</template>
