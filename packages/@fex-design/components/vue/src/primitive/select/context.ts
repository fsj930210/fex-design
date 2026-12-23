import type {
  SelectController,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import type { ComputedRef, InjectionKey } from 'vue'
import type { PopoverContextValue } from '../popover/context'

export interface SelectContextValue {
  parentPopover: PopoverContextValue | null
  controller: SelectController
  snapshot: ComputedRef<ReturnType<SelectController['getSnapshot']>>
  options: ComputedRef<readonly SelectOption[]>
  visibleOptions: ComputedRef<readonly SelectOption[]>
  selectedOptions: ComputedRef<readonly SelectOption[]>
  multiple: ComputedRef<boolean>
  showSearch: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  clearable: ComputedRef<boolean>
  loading: ComputedRef<boolean>
  ariaInvalid: ComputedRef<string | boolean | undefined>
  dataWarning: ComputedRef<string | undefined>
  virtual: ComputedRef<SelectVirtualOptions | undefined>
  listId: string
  removeValue: (value: SelectionValue) => void
}

export const selectKey: InjectionKey<SelectContextValue> = Symbol('Select')
