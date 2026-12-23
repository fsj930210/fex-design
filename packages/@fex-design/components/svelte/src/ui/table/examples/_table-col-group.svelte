<script lang="ts">
  let { columns }: { columns: readonly any[] } = $props()
</script>

<colgroup>
  {#each columns as column (column.id)}
    {@const size = column.getSize?.() ?? column.columnDef?.size}
    <col style={size ? `width:${size}px` : undefined} />
  {/each}
</colgroup>
