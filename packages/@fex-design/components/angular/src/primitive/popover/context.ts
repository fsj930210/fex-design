import { InjectionToken } from '@angular/core'
import type { PopoverController } from '@fex-design/core/popover/create-popover'
import type { PopoverSnapshot } from '@fex-design/core/popover/types'

export interface PopoverBinding {
  readonly overlay: PopoverController
  readonly snapshot: () => PopoverSnapshot
  referenceElement: HTMLElement | null
  contentElement: HTMLElement | null
  syncOptions(): void
  contextMenu?(event: Event): void
}

export const POPOVER_BINDING = new InjectionToken<PopoverBinding>('PopoverBinding')
