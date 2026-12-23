<script setup lang="ts">
import { ContextMenu } from '@fex-design/vue/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'share', label: '分享', children: [{ value: 'copy-link', label: '复制链接' }, { value: 'send', label: '发送' }] }]
</script>
<template><ContextMenu :items="items" class="rounded border border-dashed p-8">右键打开菜单</ContextMenu></template>

