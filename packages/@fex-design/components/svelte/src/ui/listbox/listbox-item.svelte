<script lang="ts" generics="TItem extends Record<string, unknown>">
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import CheckIcon from "@fex-design/svelte/icons/check.svelte";
  import {
    ListboxItem,
    ListboxItemIndicator,
    ListboxItemLabel,
    useListboxContext,
  } from "@fex-design/svelte/primitive/listbox";
  import type {
    ListboxClassNames,
    ListboxOptionState,
    ListboxStyles,
  } from "./types";

  interface Props {
    value: string | number;
    label: unknown;
    disabled: boolean;
    classNames?: ListboxClassNames | undefined;
    styles?: ListboxStyles | undefined;
    indicator?: boolean | undefined;
    labelSnippet?: Snippet<[{ item: TItem; state: ListboxOptionState }]> | undefined;
    indicatorSnippet?: Snippet<[{ item: TItem; state: ListboxOptionState }]> | undefined;
    item: TItem;
  }

  let {
    value,
    label,
    disabled,
    classNames,
    styles,
    indicator = true,
    labelSnippet,
    indicatorSnippet,
    item,
  }: Props = $props();

  const context = useListboxContext("Listbox");
  const checkable = $derived(context.checkable);
  const state = $derived<ListboxOptionState>({
    selected: context.getSnapshot().values.includes(value),
    disabled: disabled || context.disabled,
  });
</script>

<ListboxItem
  {value}
  {disabled}
  class={cn(classNames?.item)}
  style={styles?.item}
>
  <!-- 勾选模式下 checkbox 在前（与全选行一致），普通选中模式对勾标记在行尾 -->
  {#if checkable && indicator !== false}
    <ListboxItemIndicator class={cn(classNames?.itemIndicator)} style={styles?.itemIndicator}>
      {#if indicatorSnippet}
        {@render indicatorSnippet({ item, state })}
      {:else}
        <CheckIcon />
      {/if}
    </ListboxItemIndicator>
  {/if}
  <ListboxItemLabel class={cn(classNames?.itemLabel)} style={styles?.itemLabel}>
    {#if labelSnippet}
      {@render labelSnippet({ item, state })}
    {:else}
      {label}
    {/if}
  </ListboxItemLabel>
  {#if !checkable && indicator !== false}
    <ListboxItemIndicator class={cn(classNames?.itemIndicator)} style={styles?.itemIndicator}>
      {#if indicatorSnippet}
        {@render indicatorSnippet({ item, state })}
      {:else}
        <CheckIcon />
      {/if}
    </ListboxItemIndicator>
  {/if}
</ListboxItem>
