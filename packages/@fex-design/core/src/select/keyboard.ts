import type { SelectController } from './types'

export interface SelectKeyboardEventLike {
  key: string
  defaultPrevented: boolean
  preventDefault(): void
}

export interface SelectKeyboardOptions {
  /** Trigger opens the popup on arrow keys; standalone content is already visible. */
  openOnArrows?: boolean
  /** Trigger removes the last selected tag on Backspace when no search keyword is present. */
  removeOnBackspace?: boolean
}

/** Shared keyboard protocol for SelectTrigger and standalone SelectList (popover={false}). */
export function handleSelectKeyDown(
  controller: SelectController<any>,
  event: SelectKeyboardEventLike,
  options?: SelectKeyboardOptions,
): void {
  if (event.defaultPrevented) return
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      event.preventDefault()
      if (options?.openOnArrows) controller.open()
      controller.moveActive(event.key === 'ArrowDown' ? 1 : -1)
      break
    case 'Home':
    case 'End':
      event.preventDefault()
      controller.moveActiveTo(event.key === 'Home' ? 'first' : 'last')
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      controller.selectActive()
      break
    case 'Backspace':
      if (options?.removeOnBackspace && !controller.getSnapshot().searchValue)
        controller.removeLastSelected()
      break
    case 'Escape':
      controller.close()
      break
  }
}
