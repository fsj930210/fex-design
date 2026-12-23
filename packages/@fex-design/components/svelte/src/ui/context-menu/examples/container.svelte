<script lang="ts">
  import { ContextMenu } from "@fex-design/svelte/ui/context-menu";
  const items = [{ value: "rename", label: "重命名" }, { value: "copy", label: "复制" }];
  let container: HTMLElement;
</script>
<div bind:this={container} class="relative p-8"><ContextMenu {items} class="rounded border border-dashed p-8" popoverProps={{ getPopupContainer: () => container ?? document.body }}>右键打开 容器菜单</ContextMenu></div>


