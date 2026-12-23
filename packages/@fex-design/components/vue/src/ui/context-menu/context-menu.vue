<script setup lang="ts">
import { computed } from 'vue'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/vue/primitive/context-menu'
import { PopoverPortal } from '@fex-design/vue/primitive/popover'
import { MenuItems, type MenuItemData } from '@fex-design/vue/ui/menu'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'
import type { ContextMenuClassNames, ContextMenuStyles } from './types'

defineOptions({ name: 'ContextMenu' })
const props = withDefaults(defineProps<{
  items: readonly MenuItemData[]
  payload?: unknown
  class?: string
  dir?: 'ltr' | 'rtl'
  classNames?: ContextMenuClassNames
  styles?: ContextMenuStyles
  open?: ContextMenuOptions<unknown>['open'] | undefined
  defaultOpen?: ContextMenuOptions<unknown>['defaultOpen'] | undefined
  popoverProps?: ContextMenuOptions<unknown>['popoverProps']
  menuProps?: ContextMenuOptions<unknown>['menuProps']
  closeOnSelect?: boolean | undefined
}>(), {
  open: undefined,
  defaultOpen: undefined,
  closeOnSelect: undefined,
})
const rootProps = computed(() => ({
  open: props.open,
  defaultOpen: props.defaultOpen,
  popoverProps: props.popoverProps,
  menuProps: props.menuProps,
  closeOnSelect: props.closeOnSelect,
}))
</script>
<template>
  <ContextMenuRoot v-bind="rootProps">
    <ContextMenuTrigger :payload="payload" v-slot="trigger">
      <button
        :ref="trigger.ref"
        type="button"
        :style="trigger.props.style"
        :class="props.class"
        :dir="props.dir"
        aria-haspopup="menu"
        :aria-expanded="Boolean(trigger.props['aria-expanded'])"
        :data-state="trigger.props['data-state']"
        @contextmenu="trigger.props.onContextmenu"
        @keydown="trigger.props.onKeydown"
      ><slot /></button>
    </ContextMenuTrigger>
    <PopoverPortal><ContextMenuContent :class="classNames?.content" :style="styles?.content"><MenuItems :items="items" :class-names="classNames" :styles="styles" /></ContextMenuContent></PopoverPortal>
  </ContextMenuRoot>
</template>
