import type {
  SelectController,
  SelectOption,
  SelectVirtualOptions,
} from '@fex-design/core/select/types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { createContext, useContext, type Accessor } from 'solid-js'
import type { PopoverContextValue } from '../popover/popover-context'

export interface SelectContextValue {
  parentPopover: PopoverContextValue | undefined
  controller: SelectController
  snapshot: Accessor<ReturnType<SelectController['getSnapshot']>>
  options: Accessor<readonly SelectOption[]>
  visibleOptions: Accessor<readonly SelectOption[]>
  selectedOptions: Accessor<readonly SelectOption[]>
  multiple: Accessor<boolean>
  showSearch: Accessor<boolean>
  disabled: Accessor<boolean>
  clearable: Accessor<boolean>
  loading: Accessor<boolean>
  ariaInvalid: Accessor<string | boolean | undefined>
  dataWarning: Accessor<string | undefined>
  virtual: Accessor<SelectVirtualOptions | undefined>
  listId: string
  removeValue: (value: SelectionValue) => void
}
export const SelectContext = createContext<SelectContextValue>()
export function useSelect(component = 'useSelect') {
  const value = useContext(SelectContext)
  if (!value) throw new Error(`${component} must be used inside SelectRoot.`)
  return value
}
