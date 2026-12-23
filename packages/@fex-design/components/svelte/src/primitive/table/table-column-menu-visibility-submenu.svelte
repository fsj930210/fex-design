<script lang="ts">
  import {
    canToggleVisibility,
    isColumnVisible,
    toggleColumnVisibility,
  } from "@fex-design/core/table/column-visibility-model";
  import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from "../menu";
  import { CheckboxControl, CheckboxIndicator, CheckboxRoot } from "../checkbox";

  let { table }: { table: any } = $props();

  const columns = $derived.by(() => {
    void table?.store?.get?.();
    return (table?.getAllLeafColumns?.() ?? []) as any[];
  });
</script>

<SubMenu value="visibility">
  <SubMenuTrigger>Choose columns</SubMenuTrigger>
  <SubMenuContent>
    {#each columns as entry (entry.id)}
      <MenuItem
        value={`visibility-${entry.id}`}
        disabled={!canToggleVisibility(entry)}
        onclick={() => toggleColumnVisibility(entry)}
      >
        <CheckboxRoot class="pointer-events-none">
          <CheckboxControl
            checked={isColumnVisible(entry)}
            tabindex={-1}
            aria-hidden="true"
            readonly
          />
          <CheckboxIndicator />
        </CheckboxRoot>
        <span class="truncate">{entry.id}</span>
      </MenuItem>
    {/each}
  </SubMenuContent>
</SubMenu>
