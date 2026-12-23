<script lang="ts" generics="TItem extends Record<string, unknown>">
  import {
    listboxGroupClassName,
    listboxGroupLabelClassName,
    listboxSelectAllClassName,
  } from "@fex-design/components-styles/listbox";
  import type {
    ListboxNavItem,
    ListboxVirtualOptions,
  } from "@fex-design/core/selection/listbox-types";
  import {
    findListboxVirtualActiveIndex,
    getListboxVirtualEntries,
  } from "@fex-design/core/selection/listbox-virtual-entries";
  import type {
    NormalizedListboxGroup,
    NormalizedListboxOption,
  } from "@fex-design/core/selection/normalize-options";
  import { cn } from "@fex-design/utils";
  import { createVirtualizer } from "@tanstack/svelte-virtual";
  import CheckboxRoot from "@fex-design/svelte/primitive/checkbox/checkbox.svelte";
  import CheckboxControl from "@fex-design/svelte/primitive/checkbox/checkbox-control.svelte";
  import CheckboxIndicator from "@fex-design/svelte/primitive/checkbox/checkbox-indicator.svelte";
  import { get } from "svelte/store";
  import { untrack, type Snippet } from "svelte";
  import { useListboxContext } from "./context";
  import ListboxGroup from "./listbox-group.svelte";
  import ListboxGroupLabel from "./listbox-group-label.svelte";
  import ListboxItem from "./listbox-item.svelte";

  interface Props {
    groups: readonly NormalizedListboxGroup<TItem>[];
    virtual?: ListboxVirtualOptions | undefined;
    renderItem: Snippet<[NormalizedListboxOption<TItem>, { posinset: number; setsize: number }]>;
    /** checkable 时是否渲染内置全选行；默认 true。 */
    showSelectAll?: boolean | undefined;
    itemClass?: string | undefined;
    itemStyle?: string | undefined;
    groupClass?: string | undefined;
    groupStyle?: string | undefined;
    groupLabelClass?: string | undefined;
    groupLabelStyle?: string | undefined;
    class?: string | undefined;
    style?: string | undefined;
  }

  let {
    groups,
    virtual,
    renderItem,
    showSelectAll = true,
    itemClass,
    itemStyle,
    groupClass,
    groupStyle,
    groupLabelClass,
    groupLabelStyle,
    class: className,
    style,
  }: Props = $props();

  const context = useListboxContext("ListboxList");
  const navSnapshot = context.navSnapshot;
  const bulkSnapshot = context.bulkSnapshot;
  const selectAllVisible = $derived(context.checkable && showSelectAll);
  let scrollElement = $state<HTMLDivElement>();
  const entries = $derived(getListboxVirtualEntries(groups));
  const optionCount = $derived(entries.reduce((count, entry) => count + (entry.kind === "option" ? 1 : 0), 0));

  $effect(() => {
    const items: ListboxNavItem[] = entries.flatMap((entry) =>
      entry.kind === "option" ? [{ value: entry.option.value, disabled: entry.option.disabled }] : [],
    );
    context.nav.setNavItems(items);
  });

  const estimateSize = () => virtual?.itemHeight ?? 32;
  const overscan = () => virtual?.overscan ?? 4;
  const virtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: untrack(() => entries.length),
    getScrollElement: () => scrollElement ?? null,
    getItemKey: (index) => untrack(() => entries)[index]?.key ?? index,
    estimateSize: () => virtual?.itemHeight ?? 32,
    overscan: virtual?.overscan ?? 4,
    enabled: Boolean(virtual),
  });

  $effect(() => {
    void entries;
    void virtual;
    get(virtualizer).setOptions({
      count: entries.length,
      getItemKey: (index: number) => entries[index]?.key ?? index,
      estimateSize: () => estimateSize(),
      overscan: overscan(),
      enabled: Boolean(virtual),
    });
  });

  $effect(() => {
    const interaction = $navSnapshot.interaction;
    const activeValue = $navSnapshot.activeValue;
    if (!virtual || interaction !== "keyboard") return;
    const index = findListboxVirtualActiveIndex(entries, activeValue);
    if (index < 0) return;
    get(virtualizer).scrollToIndex(index, { align: "auto" });
  });

  function measure(node: HTMLDivElement) {
    get(virtualizer).measureElement(node);
    return { destroy: () => get(virtualizer).measureElement(null) };
  }

  function optionIndexAt(groupIndex: number, itemIndex: number) {
    let index = 0;
    for (let g = 0; g < groupIndex; g += 1) index += groups[g]?.options.length ?? 0;
    return index + itemIndex + 1;
  }
</script>

<div
  bind:this={scrollElement}
  data-slot="listbox-list"
  class={cn(
    // 数据驱动列表自身承接条目布局（与 Primitive 直接子元素走 root flex 布局对齐）
    "flex min-w-0 flex-col gap-2",
    context.orientation === "horizontal" && "flex-1 flex-row flex-wrap",
    virtual && "max-h-72 overflow-auto",
    className,
  )}
  {style}
>
  {#if selectAllVisible}
    <div
      data-slot="listbox-select-all"
      class={cn(listboxSelectAllClassName)}
      onclick={(event) => {
        event.stopPropagation();
        if (!$bulkSnapshot.disabled) context.bulk.toggleAll();
      }}
    >
      <CheckboxRoot disabled={$bulkSnapshot.disabled} onclick={(event) => event.stopPropagation()}>
        <CheckboxControl
          tabindex={-1}
          checked={$bulkSnapshot.checkState === "all"}
          indeterminate={$bulkSnapshot.checkState === "some"}
          onchange={() => context.bulk.toggleAll()}
        />
        <CheckboxIndicator />
      </CheckboxRoot>
      <span>全选</span>
    </div>
  {/if}
  {#if virtual}
    <div style:height={`${$virtualizer.getTotalSize()}px`} style:position="relative">
      {#each $virtualizer.getVirtualItems() as virtualItem (virtualItem.key)}
        {@const entry = entries[virtualItem.index]}
        {#if entry}
          <div
            use:measure
            data-index={virtualItem.index}
            class="absolute inset-x-0 top-0"
            style:transform={`translateY(${virtualItem.start}px)`}
          >
            {#if entry.kind === "group"}
              <div class={cn(listboxGroupLabelClassName, groupLabelClass)} style={groupLabelStyle}>
                {entry.label}
              </div>
            {:else}
              <ListboxItem
                value={entry.option.value}
                disabled={entry.option.disabled}
                posinset={entry.index + 1}
                setsize={optionCount}
                class={itemClass}
                style={itemStyle}
              >
                {@render renderItem(entry.option, { posinset: entry.index + 1, setsize: optionCount })}
              </ListboxItem>
            {/if}
          </div>
        {/if}
      {/each}
    </div>
  {:else}
    {#each groups as group, groupIndex (groupIndex)}
      {#if group.label !== undefined}
        <ListboxGroup class={cn(listboxGroupClassName, groupClass)} style={groupStyle}>
          <ListboxGroupLabel class={groupLabelClass} style={groupLabelStyle}>
            {group.label}
          </ListboxGroupLabel>
          {#each group.options as option, itemIndex (String(option.value))}
            <ListboxItem
              value={option.value}
              disabled={option.disabled}
              posinset={optionIndexAt(groupIndex, itemIndex)}
              setsize={optionCount}
              class={itemClass}
              style={itemStyle}
            >
              {@render renderItem(option, { posinset: optionIndexAt(groupIndex, itemIndex), setsize: optionCount })}
            </ListboxItem>
          {/each}
        </ListboxGroup>
      {:else}
        {#each group.options as option, itemIndex (String(option.value))}
          <ListboxItem
            value={option.value}
            disabled={option.disabled}
            posinset={optionIndexAt(groupIndex, itemIndex)}
            setsize={optionCount}
            class={itemClass}
            style={itemStyle}
          >
            {@render renderItem(option, { posinset: optionIndexAt(groupIndex, itemIndex), setsize: optionCount })}
          </ListboxItem>
        {/each}
      {/if}
    {/each}
  {/if}
</div>
