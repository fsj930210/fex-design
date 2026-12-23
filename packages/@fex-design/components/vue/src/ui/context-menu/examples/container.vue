<script setup lang="ts">
import { ref } from 'vue'
import { ContextMenu } from '@fex-design/vue/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }]
const container = ref<HTMLElement | null>(null)
const popoverProps = { getPopupContainer: () => container.value ?? document.body }
</script>
<template><div ref="container" class="relative p-8"><ContextMenu :items="items" class="rounded border border-dashed p-8" :popover-props="popoverProps">右键打开 容器菜单</ContextMenu></div></template>

