<script setup lang="ts">
import { createSelectController } from '@fex-design/core/select/create-select-controller'
import { filterSelectOptions } from '@fex-design/core/select/filter-options'
import type {
  SelectFilterOption,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import { createSelectionController } from '@fex-design/core/selection/create-selection-controller'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { computed, inject, provide, useAttrs, useId } from 'vue'
import { useCoreStore } from '@fex-design/vue/composables/use-core-store'
import PopoverRoot from '../popover/popover-root.vue'
import { popoverKey } from '../popover/context'
import { selectKey } from './context'

interface SelectChangeMeta {
  selectedItem?: SelectOption | undefined
  selectedItems: SelectOption[]
  previousSelectedValues: SelectionValue[]
  changedValues: SelectionValue[]
}

const props = withDefaults(
  defineProps<{
    options?: readonly SelectOption[]
    value?: SelectionValue | SelectionValue[]
    defaultValue?: SelectionValue | SelectionValue[]
    multiple?: boolean
    maxCount?: number
    disabled?: boolean
    clearable?: boolean
    loading?: boolean
    showSearch?: boolean
    filterOption?: SelectFilterOption
    open?: boolean | undefined
    defaultOpen?: boolean
    virtual?: SelectVirtualOptions
    popover?: boolean
    popoverProps?: Record<string, unknown>
  }>(), {
    popover: true,
    options: () => [],
    disabled: false,
    clearable: false,
    loading: false,
    showSearch: false,
    open: undefined,
  },
)
// Display attributes are forwarded to the trigger through context instead of
// falling through to PopoverRoot's DOM.
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
const ariaInvalid = computed(() => {
  const value = attrs['aria-invalid']
  return typeof value === 'string' || typeof value === 'boolean' ? value : undefined
})
const dataWarning = computed(() =>
  typeof attrs['data-warning'] === 'string' ? attrs['data-warning'] : undefined,
)
const emit = defineEmits<{
  change: [value: SelectionValue | SelectionValue[] | undefined, meta: SelectChangeMeta]
  openChange: [open: boolean]
  search: [keyword: string]
}>()
// Select owns the open-change notification; forwarding this listener to Popover would notify twice.
const popoverOptions = computed(() => ({ ...props.popoverProps, onOpenChange: undefined }))
const isMultiple = computed(() => props.multiple === true)
const selection = createSelectionController({
  get value() {
    return props.value
  },
  get defaultValue() {
    return props.defaultValue
  },
  get multiple() {
    return isMultiple.value
  },
  get disabledValues() {
    return props.options.filter((option) => option.disabled).map((option) => option.value)
  },
  onChange(values, meta) {
    const selectedItems = values.map(
      (value) =>
        props.options.find((option) => option.value === value) ?? { value, label: String(value) },
    )
    const selectedItem =
      meta.changedValues
        .map(
          (value) =>
            props.options.find((option) => option.value === value) ?? {
              value,
              label: String(value),
            },
        )
        .find((item) => values.includes(item.value)) ?? selectedItems[0]
    emit('change', isMultiple.value ? values : values[0], {
      selectedItem,
      selectedItems,
      previousSelectedValues: [...meta.previousValues],
      changedValues: [...meta.changedValues],
    })
  },
})
let controller!: ReturnType<typeof createSelectController>
controller = createSelectController({
  get disabled() {
    return props.disabled
  },
  selection,
  get options() {
    return filterSelectOptions(
      props.options,
      controller.getSnapshot().searchValue,
      props.filterOption,
    )
  },
  get multiple() {
    return isMultiple.value
  },
  get maxCount() {
    return props.maxCount
  },
  get open() {
    return props.open
  },
  get defaultOpen() {
    return props.defaultOpen
  },
  onOpenChange: (open) => emit('openChange', open),
  onSearch: (keyword) => emit('search', keyword),
})
const storeSnapshot = useCoreStore(controller)
const snapshot = computed(() => {
  void storeSnapshot.value
  return controller.getSnapshot()
})
const options = computed(() => props.options)
const visibleOptions = computed(() =>
  filterSelectOptions(props.options, snapshot.value.searchValue, props.filterOption),
)
const selectedOptions = computed(() => {
  void snapshot.value.selectedValues
  return selection
    .getSnapshot()
    .values.map(
      (value) =>
        props.options.find((option) => option.value === value) ?? { value, label: String(value) },
    )
})
provide(selectKey, {
  parentPopover: inject(popoverKey, null),
  controller,
  snapshot,
  options,
  visibleOptions,
  selectedOptions,
  multiple: isMultiple,
  showSearch: computed(() => props.showSearch),
  disabled: computed(() => props.disabled),
  clearable: computed(() => props.clearable),
  loading: computed(() => props.loading),
  ariaInvalid,
  dataWarning,
  virtual: computed(() => props.virtual),
  listId: `select-${useId()}`,
  removeValue(value) {
    if (!props.disabled) selection.unselect(value)
  },
})
function syncOpen(open: boolean) {
  if (open) controller.open()
  else controller.close()
}
</script>
<template>
  <PopoverRoot
    v-if="popover"
    v-bind="popoverOptions"
    :open="snapshot.open"
    :disabled="disabled"
    @open-change="syncOpen"
    ><slot
  /></PopoverRoot>
  <slot v-else />
</template>
