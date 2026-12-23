import { InjectionToken, type Signal } from '@angular/core'
import type { Popover } from '../popover'

export const PickerContainerToken = new InjectionToken<{
  popoverEnabled: Signal<boolean>
  popover: Popover
}>('PickerContainer')
