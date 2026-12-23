<script lang="ts">
  import { groupSelectOptions } from "@fex-design/core/select/filter-options";
  import { handleSelectKeyDown } from "@fex-design/core/select/keyboard";
  import {
    findSelectVirtualActiveIndex,
    getSelectVirtualEntries,
  } from "@fex-design/core/select/virtual-entries";
  import type { SelectOption } from "@fex-design/core/select/types";
  import {
    selectEmptyClassName,
    selectGroupLabelClassName,
    selectListClassName,
    selectLoadingClassName,
    selectOptionClassName,
    selectOptionIndicatorClassName,
    selectOptionLabelClassName,
  } from "@fex-design/components-styles/select";
  import { cn } from "@fex-design/utils";
  import { createVirtualizer } from "@tanstack/svelte-virtual";
  import { getContext, untrack, type Snippet } from "svelte";
  import { get } from "svelte/store";
  import CheckIcon from "@fex-design/svelte/icons/check.svelte";
  import { selectContextKey, type SelectContext } from "./context";
  let {
    style,
    class: className,
    emptyText = "No options",
    loadingText = "Loading...",
    option,
  }: {
    style?: string | undefined;
    class?: string;
    emptyText?: string;
    loadingText?: string;
    option?: Snippet<
      [SelectOption, { selected: boolean; active: boolean; disabled: boolean }]
    >;
  } = $props();
  const select = getContext<SelectContext>(selectContextKey);
  const snapshot = select.snapshot;
  const entries = $derived(getSelectVirtualEntries(select.visibleOptions()));
  const optionIndex = $derived(
    new Map(select.visibleOptions().map((item, index) => [item.value, index])),
  );
  const total = $derived(select.visibleOptions().length);
  const groups = $derived(groupSelectOptions(select.visibleOptions()));
  let scrollElement = $state<HTMLDivElement>();
  const estimateSize = () => select.virtual()?.itemHeight ?? 32;
  const overscan = () => select.virtual()?.overscan ?? 4;
  const virtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: untrack(() => entries.length),
    getScrollElement: () => scrollElement ?? null,
    getItemKey: (index) => untrack(() => entries)[index]?.key ?? index,
    estimateSize: untrack(estimateSize),
    overscan: untrack(overscan),
    enabled: untrack(() => Boolean(select.virtual())),
  });
  // The adapter reads options once; keep count/keys/sizes in sync through setOptions.
  $effect(() => {
    void entries;
    void select.virtual();
    get(virtualizer).setOptions({
      count: entries.length,
      getItemKey: (index) => entries[index]?.key ?? index,
      estimateSize: () => estimateSize(),
      overscan: overscan(),
      enabled: Boolean(select.virtual()),
    });
  });
  $effect(() => {
    const interaction = $snapshot.interaction;
    const activeValue = $snapshot.activeValue;
    if (!select.virtual() || interaction !== "keyboard") return;
    const index = findSelectVirtualActiveIndex(entries, activeValue);
    if (index < 0) return;
    // Keep the keyboard-active option inside the rendered window; `auto` scrolls only when needed.
    get(virtualizer).scrollToIndex(index, { align: "auto" });
  });
  function measure(node: HTMLDivElement) {
    get(virtualizer).measureElement(node);
    return { destroy: () => get(virtualizer).measureElement(null) };
  }
  const selected = (item: SelectOption) =>
    $snapshot.selectedValues.includes(item.value);
  const disabled = (item: SelectOption) =>
    item.disabled === true ||
    select.controller.selection.isDisabled(item.value);
</script>

<div
  bind:this={scrollElement}
  id={select.listId}
  role="listbox"
  tabindex="0"
  aria-activedescendant={$snapshot.activeValue !== undefined
    ? `${select.listId}-${$snapshot.activeValue}`
    : undefined}
  aria-multiselectable={select.multiple() || undefined}
  class={cn(selectListClassName, className)}
  {style}
  onkeydown={(event) => handleSelectKeyDown(select.controller, event)}
>
  {#if select.loading()}<div class={selectLoadingClassName}>{loadingText}</div>
  {:else if !select.visibleOptions().length}<div class={selectEmptyClassName}>
      {emptyText}
    </div>
  {:else if select.virtual()}<div
      style:height={`${$virtualizer.getTotalSize()}px`}
      style:position="relative"
    >
      {#each $virtualizer.getVirtualItems() as virtualItem (virtualItem.key)}
        {@const entry = entries[virtualItem.index]}
        {#if entry}<div
            use:measure
            data-index={virtualItem.index}
            class="absolute inset-x-0 top-0"
            style:transform={`translateY(${virtualItem.start}px)`}
          >
            {#if entry.kind === "group"}
              <div class={selectGroupLabelClassName}>{entry.label}</div>
            {:else}
              {@render row(entry.option, entry.index + 1, total)}
            {/if}
          </div>{/if}
      {/each}
    </div>
  {:else}{#each groups as group (group.label ?? "")}{#if group.label}<div
          class={selectGroupLabelClassName}
        >
          {group.label}
        </div>{/if}{#each group.options as item (item.value)}{@render row(
          item,
          (optionIndex.get(item.value) ?? 0) + 1,
          total,
        )}{/each}{/each}
  {/if}
</div>
{#snippet row(item: SelectOption, posinset: number, setsize: number)}{@const state =
    {
      selected: selected(item),
      active: $snapshot.activeValue === item.value,
      disabled: disabled(item),
    }}
  <div
    id={`${select.listId}-${item.value}`}
    role="option"
    tabindex="-1"
    aria-selected={state.selected}
    aria-disabled={state.disabled || undefined}
    aria-posinset={posinset}
    aria-setsize={setsize}
    data-selected={state.selected || undefined}
    data-active={state.active || undefined}
    data-disabled={state.disabled || undefined}
    class={selectOptionClassName}
    onpointermove={() =>
      select.controller.setActiveValue(item.value, "pointer")}
    onpointerdown={(event) => event.preventDefault()}
    onclick={() => !state.disabled && select.controller.selectValue(item.value)}
    onkeydown={(event) => {
      if ((event.key === "Enter" || event.key === " ") && !state.disabled) {
        event.preventDefault();
        select.controller.selectValue(item.value);
      }
    }}
  >
    <span class={selectOptionLabelClassName}
      >{#if option}{@render option(item, state)}{:else}{item.label}{/if}</span
    ><span class={selectOptionIndicatorClassName}><CheckIcon /></span>
  </div>{/snippet}
