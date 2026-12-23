import {
  DestroyRef,
  effect,
  inject,
  Injector,
  runInInjectionContext,
  untracked,
} from '@angular/core'
import { createContextMenuController as createCoreContextMenu } from '@fex-design/core/overlay/context-menu/create-context-menu-controller'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import type { PopoverController } from '@fex-design/core/popover/create-popover'
import { createCoreStoreSignal } from '@fex-design/angular/signals/core-store-signal'

export function createContextMenu<T>(
  options: () => ContextMenuOptions<T>,
  parent?: () => PopoverController | undefined,
) {
  const injector = inject(Injector)
  let controller: ReturnType<typeof createCoreContextMenu<T>> | undefined
  let snapshot:
    | (() => ReturnType<ReturnType<typeof createCoreContextMenu<T>>['getSnapshot']>)
    | undefined
  let menuSnapshot:
    | (() => ReturnType<ReturnType<typeof createCoreContextMenu<T>>['menu']['getSnapshot']>)
    | undefined

  function instance() {
    if (!controller) {
      controller = createCoreContextMenu(options(), parent?.())
      const current = controller
      snapshot = runInInjectionContext(injector, () => createCoreStoreSignal(current))
      menuSnapshot = runInInjectionContext(injector, () => createCoreStoreSignal(current.menu))
    }
    return controller
  }

  effect(() => {
    const next = options()
    untracked(() => instance().setOptions(next))
  })

  inject(DestroyRef).onDestroy(() => controller?.destroy())

  return {
    get controller() {
      return instance()
    },
    snapshot() {
      instance()
      return snapshot!()
    },
    menuSnapshot() {
      instance()
      return menuSnapshot!()
    },
    syncOptions() {
      instance().setOptions(options())
    },
  }
}
