<script lang="ts">
  import { listboxItemClassName } from "@fex-design/components-styles/listbox";
  import type { SelectionValue } from "@fex-design/core/selection/types";
  import { cn } from "@fex-design/utils";
  import { setContext, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import {
    listboxItemContextKey,
    useListboxContext,
    type ListboxItemContextValue,
  } from "./context";

  interface ListboxItemProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "onselect" | "children"
  > {
    value: SelectionValue;
    disabled?: boolean | undefined;
    onSelect?: ((value: SelectionValue) => void) | undefined;
    posinset?: number | undefined;
    setsize?: number | undefined;
    children?: Snippet | undefined;
  }

  let {
    value,
    disabled = false,
    onSelect,
    posinset,
    setsize,
    children,
    class: className,
    id,
    onclick,
    onkeydown,
    onpointermove,
    onpointerleave,
    ...rest
  }: ListboxItemProps = $props();

  const context = useListboxContext("ListboxItem");
  const navSnapshot = context.navSnapshot;
  const state = $derived(context.getSnapshot());
  const selected = $derived(state.values.includes(value));
  const itemDisabled = $derived(disabled || context.disabled);
  // 条目交互形态跟随 root 的可交互状态：selectable 或 checkable 任一开启即为 option。
  const selectable = $derived(context.selectable || context.checkable);
  const navEnabled = $derived($navSnapshot.enabled);
  const interactive = $derived(selectable && navEnabled);
  const active = $derived(interactive && $navSnapshot.activeValue === value);
  const itemId = $derived(`${context.listId}-${String(value)}`);

  setContext<ListboxItemContextValue>(listboxItemContextKey, {
    get value() {
      return value;
    },
    get disabled() {
      return itemDisabled;
    },
    get selected() {
      return selected;
    },
  });

  function select() {
    if (interactive) context.nav.setActiveValue(value, "pointer");
    context.selectItem(value);
    onSelect?.(value);
  }
</script>

<div
  {...rest}
  id={navEnabled ? itemId : id}
  role={selectable ? "option" : "listitem"}
  tabindex={navEnabled ? -1 : selectable && !itemDisabled ? 0 : undefined}
  aria-selected={selectable ? selected : undefined}
  aria-disabled={selectable ? (itemDisabled || undefined) : undefined}
  aria-posinset={interactive ? posinset : undefined}
  aria-setsize={interactive ? setsize : undefined}
  data-slot="listbox-item"
  data-checkable={context.checkable ? "true" : undefined}
  data-selected={selected ? "true" : "false"}
  data-disabled={itemDisabled ? "true" : undefined}
  data-active={active ? "true" : undefined}
  class={cn(listboxItemClassName(), className)}
  onclick={(event) => {
    onclick?.(event);
    if (!selectable) return;
    if (event.defaultPrevented || itemDisabled) return;
    select();
  }}
  onpointermove={(event) => {
    onpointermove?.(event);
    if (!selectable) return;
    if (navEnabled && !itemDisabled) context.nav.setActiveValue(value, "pointer");
  }}
  onpointerleave={(event) => {
    onpointerleave?.(event);
    // 指针离开条目时清除导航高亮，否则 data-active 灰底会一直粘在最后悬停的条目上。
    if (!selectable) return;
    if (navEnabled && !itemDisabled) context.nav.setActiveValue(undefined, "pointer");
  }}
  onkeydown={(event) => {
    onkeydown?.(event);
    if (!selectable) return;
    if (event.defaultPrevented || itemDisabled) return;
    if (navEnabled) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    select();
  }}
>
  {@render children?.()}
</div>
