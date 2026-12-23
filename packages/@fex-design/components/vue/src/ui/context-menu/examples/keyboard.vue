<script setup lang="ts">
import { ContextMenu } from '@fex-design/vue/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }]
</script>
<template><ContextMenu :items="items" class="rounded border border-dashed p-8">聚焦后按 Shift + F10</ContextMenu></template>

