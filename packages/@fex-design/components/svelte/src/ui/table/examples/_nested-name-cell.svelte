<script lang="ts">
  import NestedChildTable from "./_nested-child-table.svelte";
  import type { GroupPerson } from "./_table-example-utils";

  let {
    group,
    open,
  }: { group: GroupPerson; open: boolean } = $props();
</script>

<div>
  {group.name}
  {#if open && group.children?.length}
    <div class="mt-3 p-2">
      <NestedChildTable rows={group.children} />
    </div>
  {/if}
</div>
