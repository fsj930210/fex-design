<script lang="ts">
  import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/svelte/primitive/context-menu';
  import { MenuItem } from '@fex-design/svelte/primitive/menu';
  let value = $state('尚未选择');
</script>
<div class="flex min-h-48 items-center justify-center p-6">
  <ContextMenuRoot menuProps={{ onActivate: (info) => value = info.value }}>
    <ContextMenuTrigger>{#snippet children(trigger)}<button use:trigger.action {...trigger.props} class="rounded border border-dashed p-8">右键打开菜单</button>{/snippet}</ContextMenuTrigger>
    <ContextMenuContent>
      <MenuItem value="rename">重命名</MenuItem>
      <MenuItem value="copy">复制</MenuItem>
      <MenuItem value="disabled" disabled>禁用项</MenuItem>
    </ContextMenuContent>
  </ContextMenuRoot>
  <output class="ml-4">最近操作：{value}</output>
</div>
