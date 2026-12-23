<script setup lang="ts">
import { ContextMenu } from '@fex-design/vue/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }]
</script>
<template><div class="flex min-h-48 items-center justify-center p-6"><ContextMenu :items="items" class="rounded border p-6" :styles="{ content: { '--menu-item-height': '48px', '--menu-item-background': '#eff6ff', '--menu-item-hover-background': '#dbeafe', '--popover-padding': '8px' } }">右键打开</ContextMenu></div></template>

