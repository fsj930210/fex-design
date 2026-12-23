<script lang="ts">
  import {
    ListboxRoot,
    ListboxList,
    ListboxItemLabel,
  } from "@fex-design/svelte/primitive/listbox";
  import {
    normalizeListboxOptions,
    type NormalizedListboxOption,
  } from "@fex-design/core/selection/normalize-options";

  const options = Array.from({ length: 1000 }, (_, index) => ({
    value: index,
    label: `项目 ${index + 1}`,
  }));
  const groups = normalizeListboxOptions(options, { value: "value", label: "label" });
</script>

<div class="grid w-full max-w-md gap-3">
  <ListboxRoot>
    <ListboxList {groups} virtual={{ itemHeight: 32, overscan: 4 }}>
      {#snippet renderItem(option: NormalizedListboxOption<{ value: number; label: string }>)}
        <ListboxItemLabel>{option.label}</ListboxItemLabel>
      {/snippet}
    </ListboxList>
  </ListboxRoot>
</div>
