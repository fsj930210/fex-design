<script setup lang="ts" generic="TFeatures extends TableFeatures">
import type { Column, TableFeatures } from '@tanstack/vue-table'
import { cn } from '@fex-design/utils'
import { computed } from 'vue'
import { Button } from '../button'
import { InputControl, InputRoot } from '../input'
import { Popover, PopoverContent, PopoverPortal, PopoverTrigger } from '../popover'
import { SelectContent, SelectRoot } from '../select'
import DefaultFilterIcon from './default-filter-icon.vue'
import { RenderValue } from './helpers/render-value'
import { isColumnFilterActive } from './helpers/table-filter-state'
import type {
  TableColumnFilterMeta,
  TableColumnFilterPanelClassNames,
  TableColumnFilterPanelStyles,
  TableColumnFilterPopupProps,
} from './table-column-filter-panel.types'

defineOptions({ name: 'TableColumnFilterPanel' })

const props = withDefaults(
  defineProps<{
    column: Column<TFeatures, any>
    trigger?: import('vue').VNodeChild
    classNames?: TableColumnFilterPanelClassNames
    styles?: TableColumnFilterPanelStyles
    placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'
  }>(),
  { placement: 'bottomLeft' },
)

const api = () => props.column as unknown as Record<string, any>
const meta = computed(
  () =>
    (props.column.columnDef as any).meta?.filter as
      | TableColumnFilterMeta<TFeatures>
      | undefined,
)
const canFilter = computed(() => Boolean(api().getCanFilter?.()))
const visible = computed(() => Boolean(meta.value) && canFilter.value)

const activeValue = computed<unknown>(() => api().getFilterValue?.())
const value = computed<unknown>(() =>
  activeValue.value === undefined ? meta.value?.defaultValue : activeValue.value,
)
const active = computed(() => isColumnFilterActive(activeValue.value))

function onChange(nextValue: unknown) {
  api().setFilterValue?.(isColumnFilterActive(nextValue) ? nextValue : undefined)
}

const options = computed(() => meta.value?.options ?? [])
const multiple = computed(() => meta.value?.type === 'checkbox-select')
const selectedValues = computed<any>(() => {
  const current = value.value
  if (!multiple.value) return current
  return Array.isArray(current) ? current : current === undefined ? [] : [current]
})

function renderCustomContent(close: () => void) {
  const currentMeta = meta.value
  if (!currentMeta || currentMeta.type !== 'custom') return null
  const context: TableColumnFilterPopupProps<TFeatures> = {
    column: props.column,
    value: value.value,
    onChange,
    close,
    meta: currentMeta,
  }
  return currentMeta.popup?.(context) ?? null
}

function handleSelectChange(nextValue: unknown) {
  // 单选一次即定，选完收起；多选保持打开。
  onChange(nextValue)
}

function optionLabel(value: unknown) {
  return options.value.find((option) => option.value === value)?.label ?? String(value)
}

function handleInputKeydown(event: KeyboardEvent, close: () => void) {
  // 输入实时生效，Enter 确认并收起；输入法组合中的 Enter 不当作确认。
  if (event.key !== 'Enter' || event.isComposing) return
  event.preventDefault()
  close()
}
</script>

<template>
  <Popover v-if="visible" :placement="props.placement" v-slot="{ close }">
    <PopoverTrigger v-slot="trigger">
      <Button
        v-bind="trigger.props"
        :ref="trigger.ref"
        type="button"
        variant="text"
        :aria-label="active ? 'Filter column (active)' : 'Filter column'"
        :data-active="active || undefined"
        class="inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary"
        :class="props.classNames?.trigger"
        :style="props.styles?.trigger"
      >
        <RenderValue v-if="props.trigger != null" :value="props.trigger" />
        <RenderValue v-else-if="meta?.filterIcon != null" :value="meta.filterIcon" />
        <DefaultFilterIcon v-else :active="active" />
      </Button>
    </PopoverTrigger>
    <!-- Portalled: `TableRoot` scrolls inside `overflow: auto`, so an in-place popover is clipped at
        the first row and its coordinates resolve against the wrong offset parent. -->
    <PopoverPortal>
      <PopoverContent
        :class="cn('min-w-52', props.classNames?.content)"
        :style="props.styles?.content"
      >
        <RenderValue v-if="meta?.type === 'custom'" :value="renderCustomContent(close)" />
        <InputRoot
          v-else-if="meta?.type === 'input'"
          :value="String(value ?? '')"
          :class="props.classNames?.input"
          :style="props.styles?.input"
          @change="(nextValue) => handleSelectChange(nextValue)"
        >
          <InputControl
            aria-label="Filter value"
            placeholder="Filter"
            @keydown="handleInputKeydown($event, close)"
          />
        </InputRoot>
        <SelectRoot
          v-else
          :popover="false"
          :multiple="multiple"
          :options="options as any"
          :value="selectedValues as any"
          @change="
            (nextValue) => {
              onChange(nextValue)
              if (meta?.type === 'radio-select') close()
            }
          "
        >
          <SelectContent
            class="min-w-0 max-h-none z-auto rounded-none border-0 bg-transparent p-0 shadow-none"
            :list-props="{
              class: cn('max-h-none p-0', props.classNames?.list),
              style: props.styles?.list,
            }"
          >
            <template #option="{ option: selectOption }">
              <RenderValue :value="optionLabel(selectOption.value)" />
            </template>
          </SelectContent>
        </SelectRoot>
      </PopoverContent>
    </PopoverPortal>
  </Popover>
</template>
