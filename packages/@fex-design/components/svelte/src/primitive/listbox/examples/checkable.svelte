<script lang="ts">
  import {
    ListboxRoot,
    ListboxList,
    ListboxItemLabel,
    ListboxItemIndicator,
  } from "@fex-design/svelte/primitive/listbox";
  import {
    normalizeListboxOptions,
    type NormalizedListboxOption,
  } from "@fex-design/core/selection/normalize-options";

  const options = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "solid", label: "Solid" },
    { value: "svelte", label: "Svelte" },
    { value: "angular", label: "Angular" },
    { value: "qwik", label: "Qwik" },
    { value: "preact", label: "Preact" },
    { value: "lit", label: "Lit" },
  ];
  const groups = normalizeListboxOptions(options, { value: "value", label: "label" });
</script>

<div class="grid w-full max-w-md gap-3">
  <ListboxRoot checkable defaultValue={["react", "vue"]}>
    <ListboxList {groups}>
      {#snippet renderItem(option: NormalizedListboxOption<{ value: string; label: string }>)}
        <ListboxItemIndicator />
        <ListboxItemLabel>{option.label}</ListboxItemLabel>
      {/snippet}
    </ListboxList>
  </ListboxRoot>
</div>
