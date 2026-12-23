<script lang="ts">
  import { Button } from "@fex-design/svelte/primitive/button";
  import {
    ListboxRoot,
    ListboxItem,
    ListboxItemIndicator,
    ListboxItemLabel,
    ListboxList,
    type ListboxChangeMeta,
  } from "@fex-design/svelte/primitive/listbox";
  import {
    normalizeListboxOptions,
    type NormalizedListboxOption,
  } from "@fex-design/core/selection/normalize-options";

  const options = [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "solid", label: "Solid" },
  ];

  const groups = normalizeListboxOptions(options, { value: "value", label: "label" });

  const initialValue = "react";
  let value = $state<string | number | undefined>(initialValue);
  let changedValues = $state<string[]>([]);
  let checked = $state<string[]>(["react"]);

  function handleCheckChange(
    next: string | number | (string | number)[] | undefined,
    _meta: ListboxChangeMeta,
  ) {
    checked = Array.isArray(next) ? next.map(String) : [];
  }

  function handleChange(
    next: string | number | (string | number)[] | undefined,
    meta: ListboxChangeMeta,
  ) {
    value = next as string | number | undefined;
    changedValues = meta.changedValues.map(String);
  }

  function reset() {
    value = initialValue;
    changedValues = [];
  }
</script>

<div class="grid w-full max-w-md gap-3">
  <section class="grid gap-2">
    <div class="flex flex-wrap gap-2">
      <Button onclick={() => (value = "react")}>选择 React</Button>
      <Button onclick={() => (value = "vue")}>选择 Vue</Button>
      <Button onclick={() => (value = "solid")}>选择 Solid</Button>
      <Button onclick={reset}>重置</Button>
    </div>
    <p class="text-sm text-muted-foreground">
      当前值：{value === undefined ? "空" : value}；本次变更：
      {changedValues.length ? changedValues.join("、") : "无"}
    </p>
    <ListboxRoot selectable {value} onChange={handleChange}>
      {#each options as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
  <section class="grid gap-2">
    <p class="text-sm text-muted-foreground">非受控：默认选中 Solid</p>
    <ListboxRoot selectable defaultValue="solid">
      {#each options as option (option.value)}
        <ListboxItem value={option.value}>
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      {/each}
    </ListboxRoot>
  </section>
  <section class="grid gap-2">
    <div class="flex flex-wrap gap-2">
      <Button onclick={() => (checked = ["react", "vue", "solid"])}>全选</Button>
      <Button onclick={() => (checked = [])}>清空</Button>
    </div>
    <p class="text-sm text-muted-foreground">
      受控勾选：{checked.length ? checked.join("、") : "无"}
    </p>
    <ListboxRoot checkable value={checked} onChange={handleCheckChange}>
      <ListboxList {groups}>
        {#snippet renderItem(option: NormalizedListboxOption<{ value: string; label: string }>)}
          <ListboxItemIndicator />
          <ListboxItemLabel>{option.label}</ListboxItemLabel>
        {/snippet}
      </ListboxList>
    </ListboxRoot>
  </section>
</div>
