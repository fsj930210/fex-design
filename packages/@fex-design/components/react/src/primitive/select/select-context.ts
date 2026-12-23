import type {
  SelectController,
  SelectFilterOption,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { createContext, use, type ComponentProps } from 'react'
import type { PopoverContextValue } from '../popover/popover-context'

export interface SelectContextValue {
  parentPopover: PopoverContextValue | null
  controller: SelectController
  options: readonly SelectOption[]
  visibleOptions: readonly SelectOption[]
  filterOption?: SelectFilterOption | undefined
  multiple: boolean
  showSearch: boolean
  disabled: boolean
  clearable: boolean
  loading: boolean
  ariaInvalid?: ComponentProps<'div'>['aria-invalid'] | undefined
  dataWarning?: string | undefined
  placeholder?: string | undefined
  virtual?: SelectVirtualOptions | undefined
  listId: string
  selectedOptions: readonly SelectOption[]
  removeValue: (value: SelectionValue) => void
}

export const SelectContext = createContext<SelectContextValue | null>(null)

export function useSelectContext(component: string) {
  const context = use(SelectContext)
  if (!context) throw new Error(`${component} must be used inside SelectRoot.`)
  return context
}
