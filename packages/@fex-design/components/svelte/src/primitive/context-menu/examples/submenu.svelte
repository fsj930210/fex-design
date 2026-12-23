<script lang="ts">
  import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from "@fex-design/svelte/primitive/context-menu";
  import { MenuItem, SubMenu, SubMenuTrigger, SubMenuContent } from "@fex-design/svelte/primitive/menu";
</script>
<ContextMenuRoot><ContextMenuTrigger>{#snippet children(trigger)}<button use:trigger.action {...trigger.props} class="rounded border border-dashed p-8">右键打开菜单</button>{/snippet}</ContextMenuTrigger><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><SubMenu value="share"><SubMenuTrigger>分享</SubMenuTrigger><SubMenuContent><MenuItem value="copy-link">复制链接</MenuItem><MenuItem value="send">发送</MenuItem></SubMenuContent></SubMenu></ContextMenuContent></ContextMenuRoot>
