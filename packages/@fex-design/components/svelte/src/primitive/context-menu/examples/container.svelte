<script lang="ts">
  import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from "@fex-design/svelte/primitive/context-menu";
  import { PopoverPortal } from "@fex-design/svelte/primitive/popover";
  import { MenuItem } from "@fex-design/svelte/primitive/menu";
  let container: HTMLElement;
  const popoverProps = { getPopupContainer: () => container ?? document.body };
</script>
<div bind:this={container} class="relative p-8"><ContextMenuRoot {popoverProps}><ContextMenuTrigger>{#snippet children(trigger)}<button use:trigger.action {...trigger.props} class="rounded border border-dashed p-8">右键打开 容器菜单</button>{/snippet}</ContextMenuTrigger><PopoverPortal><ContextMenuContent><MenuItem value="rename">重命名</MenuItem><MenuItem value="copy">复制</MenuItem></ContextMenuContent></PopoverPortal></ContextMenuRoot></div>
