<script lang="ts">
  let { row }: { row: any } = $props();
</script>

{#if !row.getIsGrouped()}
  <div class="pl-6">{row.original.name}</div>
{/if}
