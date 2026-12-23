<script setup lang="ts" generic="TPayload = unknown">
import { createContextMenuController } from '@fex-design/core/overlay/context-menu/create-context-menu-controller'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import { onBeforeUnmount, provide, watchEffect, shallowRef } from 'vue'
import { useCoreStore } from '@fex-design/vue/composables/use-core-store'
import { contextMenuKey, type ContextMenuContext } from './context'
import { popoverKey } from '../popover/context'
import { menuKey, menuLevelKey, subMenuKey } from '../menu/context'

type ContextMenuRootProps<T> = {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  popoverProps?: ContextMenuOptions<T>['popoverProps']
  menuProps?: ContextMenuOptions<T>['menuProps']
  closeOnSelect?: boolean | undefined
}
type ContextMenuChangeInfo<T> = Parameters<NonNullable<ContextMenuOptions<T>['onOpenChange']>>[1]
const props = withDefaults(defineProps<ContextMenuRootProps<TPayload>>(), {
  open: undefined,
  defaultOpen: false,
  closeOnSelect: true,
})
const emit = defineEmits<{ openChange: [boolean, unknown] }>()
function createOptions(): ContextMenuOptions<TPayload> {
  return {
    open: props.open,
    defaultOpen: props.defaultOpen,
    popoverProps: props.popoverProps,
    menuProps: props.menuProps,
    closeOnSelect: props.closeOnSelect,
    onOpenChange(open: boolean, info: ContextMenuChangeInfo<TPayload>) {
      emit('openChange', open, info)
    },
  }
}
const controller = createContextMenuController<TPayload>(createOptions())
const snapshot = useCoreStore(controller)
const overlaySnapshot = useCoreStore(controller.overlay)
watchEffect(() => controller.setOptions(createOptions()))
provide(contextMenuKey, { controller, snapshot })
provide(popoverKey, {
  overlay: controller.overlay,
  snapshot: overlaySnapshot,
  arrowElement: shallowRef(null),
  triggerElement: shallowRef(null),
  hoverAncestors: controller.overlay.ancestors,
})
provide(menuKey, controller.dom)
provide(menuLevelKey, undefined)
provide(subMenuKey, undefined)
onBeforeUnmount(() => controller.destroy())
</script>
<template><slot /></template>
