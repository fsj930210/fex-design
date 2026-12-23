<script setup lang="ts" generic="TFeatures extends TableFeatures, TData extends RowData">
import type {
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
} from '@fex-design/core/sortable/types'
import type { RowData, Table, TableFeatures } from '@tanstack/vue-table'
import { GripVerticalIcon } from '@fex-design/vue/icons/grip-vertical'
import { SearchIcon } from '@fex-design/vue/icons/search'
import { SortableHandle } from '@fex-design/vue/primitive/sortable'
import {
  TreeCheckbox,
  TreeItem,
  TreeRoot,
  TreeTitle,
  TreeTrigger,
  TreeViewport,
} from '@fex-design/vue/primitive/tree'
import { cn } from '@fex-design/utils'
import { computed, useAttrs, type ClassValue, type VNodeChild } from 'vue'
import { Button } from '../button'
import { InputControl, InputPrefix, InputRoot } from '../input'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { RenderValue } from './helpers/render-value'
import TableColumnsPanelOverlay from './table-columns-panel-overlay.vue'
import { useTableColumnsPanel } from './use-table-columns-panel'

defineOptions({ name: 'TableColumnsPanel', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    table: Table<TFeatures, TData>
    trigger?: VNodeChild
    className?: string | undefined
    title?: VNodeChild
    searchPlaceholder?: string
    showCheckbox?: boolean
    showHandle?: boolean
    enableReorder?: boolean
    canDrop?: ((context: any) => boolean) | undefined
    onChange?: ((columnOrder: string[]) => void) | undefined
    onDragStart?: ((event: SortableDragStartEvent<string[]>) => void) | undefined
    onDragMove?: ((event: SortableDragMoveEvent<string[]>) => void) | undefined
    onDragOver?: ((event: SortableDragOverEvent<string[]>) => void) | undefined
    onDragEnd?: ((event: SortableDragEndEvent<string[]>) => void) | undefined
    onDragCancel?: ((event: SortableDragCancelEvent<string[]>) => void) | undefined
  }>(),
  {
    trigger: 'Columns',
    title: 'Columns',
    searchPlaceholder: 'Search columns…',
    showCheckbox: true,
    showHandle: true,
    enableReorder: true,
  },
)

const attrs = useAttrs()
const triggerClass = computed(() =>
  cn(
    'rounded border-border px-2 py-1.5 text-sm',
    props.className,
    attrs.class as ClassValue,
  ),
)

const {
  search,
  sortable,
  treeOptions,
  dragOverlay,
  itemKeyOf,
  isGroupItem,
  dragLabel,
  toggleLabel,
  groupCountText,
  rowAttrs,
  setRowRef,
  sortRow,
  sortHandle,
  setHandleRef,
  handleSearchChange,
  showAll,
  resetOrder,
} = useTableColumnsPanel(props)
</script>

<template>
  <Popover placement="bottomLeft">
    <PopoverTrigger v-slot="trigger">
      <Button
        v-bind="trigger.props"
        :ref="trigger.ref"
        type="button"
        variant="outlined"
        :class="triggerClass"
      >
        <RenderValue :value="props.trigger ?? 'Columns'" />
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-72 p-2">
      <div class="mb-2 text-sm font-medium"><RenderValue :value="props.title ?? 'Columns'" /></div>
      <InputRoot :value="search" class="mb-2" @change="handleSearchChange">
        <InputPrefix>
          <SearchIcon class="size-4 text-muted-foreground" aria-hidden="true" />
        </InputPrefix>
        <InputControl
          :placeholder="props.searchPlaceholder"
          :aria-label="props.searchPlaceholder"
        />
      </InputRoot>
      <div v-bind="sortable.getContainerProps()" class="max-h-64 overflow-y-auto">
        <TreeRoot :options="treeOptions">
          <TreeViewport v-slot="{ item }">
            <TreeItem :key="String(item.key)" :item-key="item.key" v-slot="state">
              <div
                v-bind="rowAttrs(state, itemKeyOf(item))"
                :ref="
                  (el) => setRowRef(el, state.setItemRef, sortRow(itemKeyOf(item))?.ref)
                "
              >
                <SortableHandle
                  v-if="props.enableReorder && props.showHandle"
                  v-bind="sortHandle(itemKeyOf(item)).attrs"
                  :ref="(el) => setHandleRef(el, itemKeyOf(item))"
                  variant="text"
                  :aria-label="dragLabel(item)"
                  class="inline-grid size-5 shrink-0 place-items-center p-0 text-muted-foreground"
                >
                  <GripVerticalIcon class="size-3.5" aria-hidden="true" />
                </SortableHandle>
                <TreeTrigger v-if="isGroupItem(item)" :item-key="item.key" />
                <TreeCheckbox
                  v-if="props.showCheckbox"
                  :item-key="item.key"
                  :aria-label="toggleLabel(item)"
                />
                <TreeTitle class="min-w-0 flex-1 truncate text-sm">{{
                  String(item.title)
                }}</TreeTitle>
                <span
                  v-if="props.showCheckbox && groupCountText(itemKeyOf(item))"
                  class="ml-auto text-[10px] tabular-nums text-muted-foreground"
                  >{{ groupCountText(itemKeyOf(item)) }}</span
                >
              </div>
            </TreeItem>
          </TreeViewport>
        </TreeRoot>
      </div>
      <div
        v-if="props.showCheckbox || props.enableReorder"
        class="mt-2 flex justify-between border-t border-border pt-2 text-xs"
      >
        <Button
          v-if="props.showCheckbox"
          type="button"
          variant="text"
          class="text-muted-foreground hover:text-foreground"
          @click="showAll()"
        >
          Show all
        </Button>
        <Button
          v-if="props.enableReorder"
          type="button"
          variant="text"
          class="text-muted-foreground hover:text-foreground"
          @click="resetOrder()"
        >
          Reset order
        </Button>
      </div>
      <TableColumnsPanelOverlay
        v-if="dragOverlay"
        :label="dragOverlay.label"
        :count="dragOverlay.count"
        :style="dragOverlay.style"
      />
    </PopoverContent>
  </Popover>
</template>
