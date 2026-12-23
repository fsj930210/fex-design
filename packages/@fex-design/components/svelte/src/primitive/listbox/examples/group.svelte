<script lang="ts">
  import {
    ListboxRoot,
    ListboxGroup,
    ListboxGroupLabel,
    ListboxItem,
    ListboxItemIndicator,
    ListboxItemLabel,
  } from "@fex-design/svelte/primitive/listbox";

  const groups = [
    {
      label: "主流框架",
      items: [
        { value: "react", label: "React" },
        { value: "vue", label: "Vue" },
      ],
    },
    {
      label: "轻量方案",
      items: [
        { value: "solid", label: "Solid" },
        { value: "svelte", label: "Svelte" },
      ],
    },
  ];
</script>

<div class="grid w-full max-w-md gap-3">
  <ListboxRoot>
    {#each groups as group (group.label)}
      <ListboxGroup>
        <ListboxGroupLabel>{group.label}</ListboxGroupLabel>
        {#each group.items as option (option.value)}
          <ListboxItem value={option.value}>
            <ListboxItemLabel>{option.label}</ListboxItemLabel>
            <ListboxItemIndicator />
          </ListboxItem>
        {/each}
      </ListboxGroup>
    {/each}
  </ListboxRoot>
</div>
