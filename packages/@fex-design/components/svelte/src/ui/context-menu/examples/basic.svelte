<script lang="ts">
  import { ContextMenu } from "@fex-design/svelte/ui/context-menu";
  let value = $state("尚未选择");
  const items = [{ value: "rename", label: "重命名" }, { value: "copy", label: "复制" }, { value: "disabled", label: "禁用项", disabled: true }];
</script>
<div class="flex min-h-48 items-center justify-center p-6"><ContextMenu {items} class="rounded border border-dashed p-8" menuProps={{ onActivate: (info) => value = info.value }}>右键打开菜单</ContextMenu><output class="ml-4">最近操作：{value}</output></div>


