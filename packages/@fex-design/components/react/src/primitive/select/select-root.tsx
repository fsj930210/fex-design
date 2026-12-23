import { createSelectController } from '@fex-design/core/select/create-select-controller'
import { filterSelectOptions } from '@fex-design/core/select/filter-options'
import type {
  SelectFilterOption,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import { createSelectionController } from '@fex-design/core/selection/create-selection-controller'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { type ComponentProps, type ReactNode, use, useId, useRef } from 'react'
import { useCoreStore } from '@fex-design/react/hooks/use-core-store'
import { useMemoizedFn } from '@fex-design/react/hooks/use-memoized-fn'
import { PopoverRoot } from '@fex-design/react/primitive/popover'
import { PopoverContext } from '../popover/popover-context'
import { SelectContext } from './select-context'
import { splitPopoverOptions } from '@fex-design/core/popover/options'

export interface SelectChangeMeta {
  selectedItem?: SelectOption | undefined
  selectedItems: SelectOption[]
  previousSelectedValues: SelectionValue[]
  changedValues: SelectionValue[]
}

export interface SelectRootProps extends Omit<
  ComponentProps<typeof PopoverRoot>,
  'children' | 'onOpenChange' | 'open'
> {
  children?: ReactNode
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
  placeholder?: string
  virtual?: SelectVirtualOptions
  maxCount?: number
  'aria-invalid'?: ComponentProps<'div'>['aria-invalid']
  'data-warning'?: string | undefined
  popover?: boolean | undefined
}

export function SelectRoot(props: SelectRootProps) {
  const parentPopover = use(PopoverContext)
  const multiple = props.multiple === true
  const optionsRef = useRef({ ...props, multiple })
  Object.assign(optionsRef.current, props, { multiple })
  const selectionRef = useRef<ReturnType<typeof createSelectionController> | null>(null)
  selectionRef.current ??= createSelectionController({
    get value() {
      return optionsRef.current.value
    },
    get defaultValue() {
      return optionsRef.current.defaultValue
    },
    get multiple() {
      return optionsRef.current.multiple
    },
    get disabledValues() {
      return optionsRef.current.options
        ?.filter((option) => option.disabled)
        .map((option) => option.value)
    },
    onChange: (values, meta) => {
      const resolveOption = (value: SelectionValue) =>
        optionsRef.current.options?.find((option) => option.value === value) ?? {
          value,
          label: String(value),
        }
      const selectedItems = values.map(resolveOption)
      const selectedItem =
        meta.changedValues.map(resolveOption).find((item) => values.includes(item.value)) ??
        selectedItems[0]
      optionsRef.current.onChange?.(optionsRef.current.multiple ? values : values[0], {
        selectedItem,
        selectedItems,
        previousSelectedValues: meta.previousValues,
        changedValues: meta.changedValues,
      })
    },
  })
  const controllerRef = useRef<ReturnType<typeof createSelectController> | null>(null)
  controllerRef.current ??= createSelectController({
    get disabled() {
      return optionsRef.current.disabled
    },
    selection: selectionRef.current,
    get options() {
      const keyword = controllerRef.current?.getSnapshot().searchValue ?? ''
      return filterSelectOptions(
        optionsRef.current.options ?? [],
        keyword,
        optionsRef.current.filterOption,
      )
    },
    get multiple() {
      return optionsRef.current.multiple
    },
    get maxCount() {
      return optionsRef.current.maxCount
    },
    get open() {
      return optionsRef.current.open
    },
    get defaultOpen() {
      return optionsRef.current.defaultOpen
    },
    onOpenChange: (open) => optionsRef.current.onOpenChange?.(open),
    onSearch: (keyword) => optionsRef.current.onSearch?.(keyword),
  })
  const snapshot = useCoreStore(controllerRef.current)
  const selection = useCoreStore(selectionRef.current!)
  const options = props.options ?? []
  const visibleOptions = filterSelectOptions(options, snapshot.searchValue, props.filterOption)
  const selectedOptions = selection.values.map(
    (value) => options.find((item) => item.value === value) ?? { value, label: String(value) },
  )
  const listId = useId()
  const handlePopoverOpenChange = useMemoizedFn((open: boolean) => {
    if (open) controllerRef.current?.open()
    else controllerRef.current?.close()
  })
  const [popoverOptions] = splitPopoverOptions(props)
  return (
    <SelectContext
      value={{
        parentPopover,
        controller: controllerRef.current,
        options,
        visibleOptions,
        filterOption: props.filterOption,
        multiple,
        showSearch: props.showSearch === true,
        disabled: props.disabled === true,
        clearable: props.clearable === true,
        loading: props.loading === true,
        ariaInvalid: props['aria-invalid'],
        dataWarning: props['data-warning'],
        placeholder: props.placeholder,
        virtual: props.virtual,
        listId,
        selectedOptions,
        removeValue: (value) => {
          if (!props.disabled) selectionRef.current?.unselect(value)
        },
      }}
    >
      {props.popover === false ? (
        props.children
      ) : (
        <PopoverRoot
          {...popoverOptions}
          open={snapshot.open}
          defaultOpen={props.defaultOpen}
          disabled={props.disabled}
          onOpenChange={handlePopoverOpenChange}
        >
          {props.children}
        </PopoverRoot>
      )}
    </SelectContext>
  )
}
