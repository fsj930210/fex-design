<script setup lang="ts">
import { ref } from 'vue'
import { ContextMenu } from '@fex-design/vue/ui/context-menu'
const value = ref('尚未选择')
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }, { value: 'disabled', label: '禁用项', disabled: true }]
</script>
<template><div class="flex min-h-48 items-center justify-center p-6"><ContextMenu :items="items" class="rounded border border-dashed p-8" :menu-props="{ onActivate: (info) => value = info.value }">右键打开菜单</ContextMenu><output class="ml-4">最近操作：{{ value }}</output></div></template>

