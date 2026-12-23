<script lang="ts">
  import { TableColumnFilterPanel, TableColumnSortButton } from "@fex-design/svelte/ui/table";

  let {
    label,
    column,
    withFilter = false,
  }: { label: string; column: any; withFilter?: boolean } = $props();
</script>

<div class="flex items-center gap-1">
  <span>{label}</span>
  <TableColumnSortButton {column} />
  {#if withFilter}
    <TableColumnFilterPanel {column} />
  {/if}
</div>
