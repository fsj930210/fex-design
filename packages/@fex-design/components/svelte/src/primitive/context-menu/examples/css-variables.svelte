<script lang="ts">
  import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from "@fex-design/svelte/primitive/context-menu"; import { MenuItem } from "@fex-design/svelte/primitive/menu";
</script>
<div class="flex min-h-48 items-center justify-center p-6"><ContextMenuRoot><ContextMenuTrigger>{#snippet children(trigger)}<button use:trigger.action {...trigger.props} class="rounded border p-6">右键打开</button>{/snippet}</ContextMenuTrigger><ContextMenuContent style="--menu-item-height: 48px; --menu-item-background: #eff6ff; --menu-item-hover-background: #dbeafe; --popover-padding: 8px"><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></ContextMenuRoot></div>
