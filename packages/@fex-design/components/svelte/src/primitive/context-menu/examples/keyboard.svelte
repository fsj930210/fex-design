<script lang="ts">
  import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from "@fex-design/svelte/primitive/context-menu";
  import { MenuItem } from "@fex-design/svelte/primitive/menu";
</script>
<ContextMenuRoot><ContextMenuTrigger>{#snippet children(trigger)}<button use:trigger.action {...trigger.props} class="rounded border border-dashed p-8">聚焦后按 Shift + F10</button>{/snippet}</ContextMenuTrigger><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></ContextMenuRoot>
