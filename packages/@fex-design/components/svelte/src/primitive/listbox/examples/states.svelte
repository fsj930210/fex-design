<script lang="ts">
  import {
    ListboxRoot,
    ListboxItem,
    ListboxItemIndicator,
    ListboxItemLabel,
  } from "@fex-design/svelte/primitive/listbox";

  const items = [
    { value: "unselected", label: "未选中", disabled: false },
    { value: "selected", label: "已选中", disabled: false },
    { value: "disabled", label: "禁用", disabled: true },
    { value: "disabled-selected", label: "禁用且已选中", disabled: true },
  ];

  const checkItems = [
    { value: "unchecked", label: "未勾选" },
    { value: "checked", label: "已勾选" },
    { value: "disabled", label: "禁用", disabled: true },
    { value: "disabled-checked", label: "禁用且已勾选", disabled: true },
  ];

  const disabledOptions = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
  ];
</script>

<div class="grid w-full max-w-md gap-3">
  <section class="grid gap-2">
    <p class="text-sm text-muted-foreground">选中状态（selectable）</p>
    <ListboxRoot selectable multiple defaultValue={["selected", "disabled-selected"]}>
      {#each items as item (item.value)}
        <ListboxItem value={item.value} disabled={item.disabled}>
          <ListboxItemLabel>{item.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
  <section class="grid gap-2">
    <p class="text-sm text-muted-foreground">勾选状态（checkable）</p>
    <ListboxRoot checkable defaultValue={["checked", "disabled-checked"]}>
      {#each checkItems as item (item.value)}
        <ListboxItem value={item.value} disabled={item.disabled}>
          <ListboxItemIndicator />
          <ListboxItemLabel>{item.label}</ListboxItemLabel>
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
  <section class="grid gap-2">
    <p class="text-sm text-muted-foreground">整体禁用</p>
    <ListboxRoot selectable disabled defaultValue="react">
      {#each disabledOptions as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
</div>
