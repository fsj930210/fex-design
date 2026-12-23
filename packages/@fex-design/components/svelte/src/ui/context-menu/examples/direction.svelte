<script lang="ts">
  import { ContextMenu } from "@fex-design/svelte/ui/context-menu";
  const items = [{ value: "rename", label: "重命名" }, { value: "share", label: "分享", children: [{ value: "copy-link", label: "复制链接" }, { value: "send", label: "发送" }] }];
</script>
<div class="grid grid-cols-2 gap-4 p-6"><ContextMenu {items} class="rounded border p-6" dir="ltr" menuProps={{ dir: "ltr" }}>LTR 右键</ContextMenu><ContextMenu {items} class="rounded border p-6" dir="rtl" menuProps={{ dir: "rtl" }}>RTL 右键</ContextMenu></div>


