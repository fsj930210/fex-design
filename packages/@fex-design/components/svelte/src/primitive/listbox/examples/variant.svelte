<script lang="ts">
  import {
    ListboxRoot,
    ListboxItem,
    ListboxItemIndicator,
    ListboxItemLabel,
  } from "@fex-design/svelte/primitive/listbox";

  const options = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "solid", label: "Solid" },
  ];
</script>

<div class="grid w-full max-w-2xl gap-6 md:grid-cols-2">
  <section class="grid min-w-0 gap-2">
    <h3>中性默认</h3>
    <ListboxRoot>
      {#each options as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
  <section class="grid min-w-0 gap-2">
    <h3>card 卡片外观</h3>
    <ListboxRoot variant="card">
      {#each options as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
</div>
