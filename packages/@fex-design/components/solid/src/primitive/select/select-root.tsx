import { createSelectController } from '@fex-design/core/select/create-select-controller'
import { filterSelectOptions } from '@fex-design/core/select/filter-options'
import type {
  SelectFilterOption,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import { createSelectionController } from '@fex-design/core/selection/create-selection-controller'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { createMemo, createUniqueId, useContext, type ParentProps } from 'solid-js'
import { createCoreStoreSignal } from '@fex-design/solid/primitives/create-core-store-signal'
import { Popover } from '../popover'
import type { PopoverProps } from '../popover'
import { PopoverContext } from '../popover/popover-context'
import { SelectContext } from './select-context'

export interface SelectChangeMeta {
  selectedItem?: SelectOption | undefined
  selectedItems: SelectOption[]
  previousSelectedValues: SelectionValue[]
  changedValues: SelectionValue[]
}
export interface SelectRootProps extends ParentProps {
  options?: readonly SelectOption[]
  multiple?: boolean
  value?: SelectionValue | SelectionValue[]
  defaultValue?: SelectionValue | SelectionValue[]
  onChange?: (value: SelectionValue | SelectionValue[] | undefined, meta: SelectChangeMeta) => void
  showSearch?: boolean
  filterOption?: SelectFilterOption
  onSearch?: (keyword: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  clearable?: boolean
  loading?: boolean
  disabled?: boolean
  virtual?: SelectVirtualOptions
  maxCount?: number
  'aria-invalid'?: string | boolean | undefined
  'data-warning'?: string | undefined
  popover?: boolean | undefined
  popoverProps?: Omit<PopoverProps, 'children'>
}
export function SelectRoot(props: SelectRootProps) {
  const parentPopover = useContext(PopoverContext)
  const multiple = () => props.multiple === true
  const selection = createSelectionController({
    get value() {
      return props.value
    },
    get defaultValue() {
      return props.defaultValue
    },
    get multiple() {
      return multiple()
    },
    get disabledValues() {
      return props.options?.filter((option) => option.disabled).map((option) => option.value)
    },
    onChange(values, meta) {
      const resolve = (value: SelectionValue) =>
        props.options?.find((option) => option.value === value) ?? { value, label: String(value) }
      const selectedItems = values.map(resolve)
      const selectedItem =
        meta.changedValues.map(resolve).find((item) => values.includes(item.value)) ??
        selectedItems[0]
      props.onChange?.(multiple() ? values : values[0], {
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
        props.options ?? [],
        controller.getSnapshot().searchValue,
        props.filterOption,
      )
    },
    get multiple() {
      return multiple()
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
    onOpenChange: (open) => props.onOpenChange?.(open),
    onSearch: (keyword) => props.onSearch?.(keyword),
  })
  const storeSnapshot = createCoreStoreSignal(controller)
  const snapshot = createMemo(() => {
    storeSnapshot()
    return controller.getSnapshot()
  })
  const options = () => props.options ?? []
  const visibleOptions = createMemo(() =>
    filterSelectOptions(options(), snapshot().searchValue, props.filterOption),
  )
  const selectedOptions = createMemo(() => {
    snapshot()
    return selection
      .getSnapshot()
      .values.map(
        (value) =>
          options().find((item) => item.value === value) ?? { value, label: String(value) },
      )
  })
  const context = {
    parentPopover,
    controller,
    snapshot,
    options,
    visibleOptions,
    selectedOptions,
    multiple,
    showSearch: () => props.showSearch === true,
    disabled: () => props.disabled === true,
    clearable: () => props.clearable === true,
    loading: () => props.loading === true,
    ariaInvalid: () => props['aria-invalid'],
    dataWarning: () => props['data-warning'],
    virtual: () => props.virtual,
    listId: `select-${createUniqueId()}`,
    removeValue: (value: SelectionValue) => {
      if (!props.disabled) selection.unselect(value)
    },
  }
  return (
    <SelectContext.Provider value={context}>
      {props.popover === false ? (
        props.children
      ) : (
        <Popover
          {...props.popoverProps}
          disabled={props.disabled}
          open={snapshot().open}
          defaultOpen={props.defaultOpen ?? false}
          onOpenChange={(open) => (open ? controller.open() : controller.close())}
        >
          {props.children}
        </Popover>
      )}
    </SelectContext.Provider>
  )
}
