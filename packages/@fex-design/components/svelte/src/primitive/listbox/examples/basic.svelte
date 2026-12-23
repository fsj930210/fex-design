<script lang="ts">
  import {
    ListboxRoot,
    ListboxItem,
    ListboxItemLabel,
  } from "@fex-design/svelte/primitive/listbox";

  const options = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "solid", label: "Solid" },
  ];
</script>

<div class="grid w-full max-w-md gap-3">
  <ListboxRoot>
    {#each options as option (option.value)}
      <ListboxItem value={option.value}>
        <ListboxItemLabel>{option.label}</ListboxItemLabel>
      </ListboxItem>
    {/each}
  </ListboxRoot>
</div>
