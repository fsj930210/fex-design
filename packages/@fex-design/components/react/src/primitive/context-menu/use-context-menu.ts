import { use } from 'react'
import { createContextMenuController } from '@fex-design/core/overlay/context-menu/create-context-menu-controller'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import { useLazyRef } from '@fex-design/react/hooks/use-lazy-ref'
import { useCoreStore } from '@fex-design/react/hooks/use-core-store'
import { useIsomorphicLayoutEffect } from '@fex-design/react/hooks/use-isomorphic-layout-effect'
import useUnmount from '@fex-design/react/hooks/use-unmount'
import { PopoverContext } from '../popover/popover-context'

export function useContextMenuBinding<T>(options: ContextMenuOptions<T> = {}) {
  const parent = use(PopoverContext)
  const controller = useLazyRef(() => createContextMenuController(options, parent?.overlay)).current
  useIsomorphicLayoutEffect(() => controller.setOptions(options))
  useUnmount(() => controller.destroy())
  const popover = useLazyRef(() => ({
    overlay: controller.overlay,
    triggerRef: { current: null },
    arrowRef: { current: null },
    hoverAncestors: controller.overlay.ancestors,
    parentOverlay: parent?.overlay,
  })).current
  return { controller, popover }
}

export function useContextMenu<T>(options: ContextMenuOptions<T> = {}) {
  const binding = useContextMenuBinding(options)
  const snapshot = useCoreStore(binding.controller)
  const menuSnapshot = useCoreStore(binding.controller.menu)
  return { ...binding, snapshot, menuSnapshot }
}
