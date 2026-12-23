<script setup lang="ts">
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/vue/primitive/context-menu'
import { MenuItem } from '@fex-design/vue/primitive/menu'
</script>
<template><div class="flex min-h-48 items-center justify-center p-6"><ContextMenuRoot><ContextMenuTrigger v-slot="trigger"><button v-bind="trigger.props" :ref="trigger.ref" class="rounded border p-6">右键打开</button></ContextMenuTrigger><ContextMenuContent style="--menu-item-height: 48px; --menu-item-background: #eff6ff; --menu-item-hover-background: #dbeafe; --popover-padding: 8px"><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></ContextMenuRoot></div></template>
