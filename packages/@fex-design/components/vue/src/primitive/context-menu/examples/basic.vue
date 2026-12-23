<script setup lang="ts">
import { ref } from 'vue'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/vue/primitive/context-menu'
import { MenuItem } from '@fex-design/vue/primitive/menu'
import { PopoverPortal } from '@fex-design/vue/primitive/popover'
const value = ref('尚未选择')
const menuProps = { onActivate: (info: { value: string }) => { value.value = info.value } }
</script>
<template>
  <div class="flex min-h-48 items-center justify-center p-6">
    <ContextMenuRoot :menu-props="menuProps">
      <ContextMenuTrigger v-slot="trigger"><button v-bind="trigger.props" :ref="trigger.ref" class="rounded border border-dashed p-8">右键打开菜单</button></ContextMenuTrigger>
      <PopoverPortal><ContextMenuContent>
        <MenuItem value="rename">重命名</MenuItem>
        <MenuItem value="copy">复制</MenuItem>
        <MenuItem value="disabled" disabled>禁用项</MenuItem>
      </ContextMenuContent></PopoverPortal>
    </ContextMenuRoot>
    <output class="ml-4">最近操作：{{ value }}</output>
  </div>
</template>
