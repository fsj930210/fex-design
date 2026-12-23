import type {
  SelectController,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import type { Readable } from 'svelte/store'
import type { PopoverContext } from '../popover/popover-context'
export const selectContextKey = Symbol('Select')
export interface SelectContext {
  parentPopover: PopoverContext | undefined
  controller: SelectController
  snapshot: Readable<ReturnType<SelectController['getSnapshot']>>
  options: () => readonly SelectOption[]
  visibleOptions: () => readonly SelectOption[]
  selectedOptions: () => readonly SelectOption[]
  multiple: () => boolean
  showSearch: () => boolean
  disabled: () => boolean
  clearable: () => boolean
  loading: () => boolean
  ariaInvalid: () => string | boolean | undefined
  dataWarning: () => string | undefined
  virtual: () => SelectVirtualOptions | undefined
  listId: string
  removeValue: (value: SelectionValue) => void
}
