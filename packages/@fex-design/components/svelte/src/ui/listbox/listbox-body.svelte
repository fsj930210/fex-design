<script lang="ts" generics="TItem extends Record<string, unknown>">
  import {
    normalizeListboxOptions,
    type ListboxFieldNames,
    type ListboxGroupInput,
    type NormalizedListboxOption,
  } from "@fex-design/core/selection/normalize-options";
  import type { ListboxVirtualOptions } from "@fex-design/core/selection/listbox-types";
  import {
    ListboxItemIndicator,
    ListboxItemLabel,
    ListboxList,
    useListboxContext,
  } from "@fex-design/svelte/primitive/listbox";
  import CheckIcon from "@fex-design/svelte/icons/check.svelte";
  import type { Snippet } from "svelte";
  import type {
    ListboxClassNames,
    ListboxOptionState,
    ListboxStyles,
  } from "./types";

  interface Props {
    options: readonly (TItem | ListboxGroupInput<TItem>)[];
    fieldNames: ListboxFieldNames<TItem>;
    virtual?: ListboxVirtualOptions | undefined;
    /** checkable 时是否渲染内置全选行；默认 true。 */
    showSelectAll?: boolean | undefined;
    classNames?: ListboxClassNames | undefined;
    styles?: ListboxStyles | undefined;
    indicator?: boolean | undefined;
    labelSnippet?: Snippet<[{ item: TItem; state: ListboxOptionState }]> | undefined;
    indicatorSnippet?: Snippet<[{ item: TItem; state: ListboxOptionState }]> | undefined;
  }

  let {
    options,
    fieldNames,
    virtual,
    showSelectAll = true,
    classNames,
    styles,
    indicator = true,
    labelSnippet,
    indicatorSnippet,
  }: Props = $props();

  const context = useListboxContext("Listbox");
  const groups = $derived(normalizeListboxOptions(options, fieldNames));

  function stateOf(option: NormalizedListboxOption<TItem>): ListboxOptionState {
    return {
      selected: context.getSnapshot().values.includes(option.value),
      disabled: option.disabled || context.disabled,
    };
  }
</script>

<ListboxList
  {groups}
  {virtual}
  {showSelectAll}
  itemClass={classNames?.item}
  itemStyle={styles?.item as string | undefined}
  groupClass={classNames?.group}
  groupStyle={styles?.group as string | undefined}
  groupLabelClass={classNames?.groupLabel}
  groupLabelStyle={styles?.groupLabel as string | undefined}
>
  {#snippet renderItem(option: NormalizedListboxOption<TItem>, _meta: { posinset: number; setsize: number })}
    <!-- 勾选模式下 checkbox 在前（与全选行一致），checkbox 由 ListboxItemIndicator 自身渲染；
         普通选中模式对勾标记在行尾 -->
    {#if context.checkable && indicator !== false}
      <ListboxItemIndicator class={classNames?.itemIndicator} style={styles?.itemIndicator as string | undefined} />
    {/if}
    <ListboxItemLabel class={classNames?.itemLabel} style={styles?.itemLabel as string | undefined}>
      {#if labelSnippet}
        {@render labelSnippet({ item: option.data as TItem, state: stateOf(option) })}
      {:else}
        {option.label}
      {/if}
    </ListboxItemLabel>
    {#if !context.checkable && indicator !== false}
      <ListboxItemIndicator class={classNames?.itemIndicator} style={styles?.itemIndicator as string | undefined}>
        {#if indicatorSnippet}
          {@render indicatorSnippet({ item: option.data as TItem, state: stateOf(option) })}
        {:else}
          <CheckIcon />
        {/if}
      </ListboxItemIndicator>
    {/if}
  {/snippet}
</ListboxList>
