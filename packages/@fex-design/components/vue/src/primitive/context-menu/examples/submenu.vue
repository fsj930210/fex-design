<script setup lang="ts">
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/vue/primitive/context-menu'
import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from '@fex-design/vue/primitive/menu'
</script>
<template><ContextMenuRoot><ContextMenuTrigger v-slot="trigger"><button v-bind="trigger.props" :ref="trigger.ref" class="rounded border border-dashed p-8">右键打开菜单</button></ContextMenuTrigger><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><SubMenu value="share"><SubMenuTrigger>分享</SubMenuTrigger><SubMenuContent><MenuItem value="copy-link">复制链接</MenuItem><MenuItem value="send">发送</MenuItem></SubMenuContent></SubMenu></ContextMenuContent></ContextMenuRoot></template>
