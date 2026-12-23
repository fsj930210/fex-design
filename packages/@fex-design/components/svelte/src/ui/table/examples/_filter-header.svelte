<script lang="ts">
  import { TableColumnFilterPanel } from "@fex-design/svelte/ui/table";

  let { label, column }: { label: string; column: any } = $props();
</script>

<div class="flex items-center gap-1">
  <span>{label}</span>
  <TableColumnFilterPanel {column} />
</div>
