<script lang="ts">
  import MoreIcon from "@fex-design/svelte/icons/more";
  import { TableColumnMenu } from "@fex-design/svelte/ui/table";

  let {
    label,
    column,
    table,
    strategies,
    items,
  }: {
    label: string;
    column: any;
    table: any;
    strategies: any;
    items: readonly string[];
  } = $props();
</script>

<div class="flex items-center gap-1">
  <span>{label}</span>
  <TableColumnMenu {column} {table} {items} {strategies}>
    <MoreIcon class="size-4" />
  </TableColumnMenu>
</div>
