<script lang="ts">
  let { row, value }: { row: any; value: unknown } = $props();
</script>

{#if row.getIsGrouped()}
  <span class="font-medium">{String(value)}<span class="ml-2 text-xs font-normal text-muted-foreground">{row.subRows.length} 条</span></span>
{/if}
