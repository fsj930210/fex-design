<script setup lang="ts" generic="TPayload = unknown">
import { useAttrs } from 'vue'
import { PopoverTrigger } from '../popover'
import { useContextMenuContext } from './context'

defineOptions({ name: 'ContextMenuTrigger', inheritAttrs: false })

const attrs = useAttrs()
const props = defineProps<{ payload?: TPayload }>()
const { controller, snapshot } = useContextMenuContext<TPayload>('ContextMenuTrigger')
function callNativeHandler(name: string, event: Event) {
  const handlers = attrs[name]
  for (const handler of Array.isArray(handlers) ? handlers : [handlers]) {
    if (typeof handler === 'function') handler(event)
  }
}

function openAt(
  event: MouseEvent | KeyboardEvent,
  x = 'clientX' in event ? event.clientX : 0,
  y = 'clientY' in event ? event.clientY : 0,
) {
  const element =
    event.currentTarget instanceof HTMLElement
      ? event.currentTarget
      : event.target instanceof HTMLElement
        ? event.target
        : null
  if (event.defaultPrevented || !element) return
  controller.openAt(
    { payload: props.payload, element, clientX: x, clientY: y, event },
    {
      target: event.target,
      currentTarget: element,
      clientX: x,
      clientY: y,
      button: 'button' in event ? event.button : undefined,
      event,
      preventDefault: () => event.preventDefault(),
      stopPropagation: () => event.stopPropagation(),
    },
  )
}

function contextMenu(event: MouseEvent) {
  callNativeHandler('onContextmenu', event)
  if (!event.defaultPrevented) openAt(event)
}

function keydown(event: KeyboardEvent) {
  callNativeHandler('onKeydown', event)
  if (event.defaultPrevented) return
  if ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu') {
    event.preventDefault()
    const element = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    const rect = element?.getBoundingClientRect()
    openAt(event, rect?.left ?? 0, rect?.bottom ?? 0)
  }
}

</script>

<template>
  <PopoverTrigger v-bind="attrs" v-slot="popover">
    <slot
      :props="{
        ...popover.props,
        'aria-haspopup': 'menu',
        'data-state': snapshot.overlay.open ? 'open' : 'closed',
        onContextmenu: contextMenu,
        onKeydown: keydown,
      }"
      :ref="popover.ref"
      :state="popover.state"
    />
  </PopoverTrigger>
</template>
