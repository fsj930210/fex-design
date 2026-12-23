<script setup lang="ts">
import { ContextMenu } from '@fex-design/vue/ui/context-menu'
const items = [{ value: 'rename', label: '重命名' }, { value: 'share', label: '分享', children: [{ value: 'copy-link', label: '复制链接' }, { value: 'send', label: '发送' }] }]
</script>
<template><div class="grid grid-cols-2 gap-4 p-6"><ContextMenu :items="items" class="rounded border p-6" dir="ltr" :menu-props="{ dir: 'ltr' }">LTR 右键</ContextMenu><ContextMenu :items="items" class="rounded border p-6" dir="rtl" :menu-props="{ dir: 'rtl' }">RTL 右键</ContextMenu></div></template>

