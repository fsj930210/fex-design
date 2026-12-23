<script setup lang="ts">
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/vue/primitive/context-menu'
import { PopoverPortal } from '@fex-design/vue/primitive/popover'
import { MenuItem } from '@fex-design/vue/primitive/menu'
import { ref } from 'vue'
const container = ref<HTMLElement | null>(null)
const popoverProps = { getPopupContainer: () => container.value ?? document.body }
</script>
<template><div ref="container" class="relative p-8"><ContextMenuRoot :popover-props="popoverProps"><ContextMenuTrigger v-slot="trigger"><button v-bind="trigger.props" :ref="trigger.ref" class="rounded border border-dashed p-8">右键打开 容器菜单</button></ContextMenuTrigger><PopoverPortal><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></PopoverPortal></ContextMenuRoot></div></template>
