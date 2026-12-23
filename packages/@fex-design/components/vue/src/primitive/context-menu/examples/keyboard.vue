<script setup lang="ts">
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/vue/primitive/context-menu'
import { MenuItem } from '@fex-design/vue/primitive/menu'
</script>
<template><ContextMenuRoot><ContextMenuTrigger v-slot="trigger"><button v-bind="trigger.props" :ref="trigger.ref" class="rounded border border-dashed p-8">聚焦后按 Shift + F10</button></ContextMenuTrigger><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></ContextMenuRoot></template>
