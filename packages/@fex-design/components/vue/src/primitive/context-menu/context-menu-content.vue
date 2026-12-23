<script setup lang="ts">
import { computed, shallowRef, useAttrs, watch } from 'vue'
import { menuContentClassName, menuRootClassName } from '@fex-design/components-styles/menu'
import { popoverMenuContentClassName } from '@fex-design/components-styles/popover'
import { useCoreStore } from '@fex-design/vue/composables/use-core-store'
import { PopoverContent } from '../popover'
import { useContextMenuContext } from './context'

defineOptions({ name: 'ContextMenuContent', inheritAttrs: false })
const attrs = useAttrs()
const { controller } = useContextMenuContext('ContextMenuContent')
const snapshot = useCoreStore(controller.menu)
const content = shallowRef<InstanceType<typeof PopoverContent> | null>(null)
const element = computed(() => content.value?.element ?? null)
const contentClass = computed(() => [
  popoverMenuContentClassName,
  menuRootClassName({ size: snapshot.value.size, color: 'none' }),
  menuContentClassName({ layout: 'vertical', background: 'none' }),
  attrs.class,
].filter(Boolean).join(' '))
defineExpose({ element })
watch(element, (host, _, onCleanup) => {
  if (host instanceof HTMLElement) onCleanup(controller.bindContent(host))
}, { flush: 'post' })
</script>
<template>
  <PopoverContent
    ref="content"
    role="menu"
    :class="contentClass"
    :style="attrs.style"
  >
    <slot />
  </PopoverContent>
</template>
