<script lang="ts">
  import { listboxItemIndicatorClassName } from "@fex-design/components-styles/listbox";
  import CheckIcon from "@fex-design/svelte/icons/check.svelte";
  import CheckboxRoot from "@fex-design/svelte/primitive/checkbox/checkbox.svelte";
  import CheckboxControl from "@fex-design/svelte/primitive/checkbox/checkbox-control.svelte";
  import CheckboxIndicator from "@fex-design/svelte/primitive/checkbox/checkbox-indicator.svelte";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { useListItemContext, useListboxContext } from "./context";

  interface ListboxItemIndicatorProps extends Omit<
    HTMLAttributes<HTMLSpanElement>,
    "children" | "onclick" | "onchange"
  > {
    children?: Snippet | undefined;
  }

  let {
    children,
    class: className,
    style,
  }: ListboxItemIndicatorProps = $props();
  const context = useListboxContext("ListboxItemIndicator");
  const item = useListItemContext("ListboxItemIndicator");

  function handleControlChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    context.selectItem(item.value);
    // 受控语义：checkbox 状态完全由 selection 决定，回滚原生勾选。
    input.checked = item.selected;
  }
</script>

{#if context.checkable}
  <CheckboxRoot
    data-slot="listbox-item-indicator"
    class={cn("shrink-0", className)}
    {style}
    disabled={item.disabled}
    onclick={(event) => event.stopPropagation()}
  >
    <CheckboxControl
      tabindex={-1}
      checked={item.selected}
      onchange={handleControlChange}
    />
    <CheckboxIndicator />
  </CheckboxRoot>
{:else}
  <span
    aria-hidden="true"
    data-slot="listbox-item-indicator"
    class={cn(listboxItemIndicatorClassName, className)}
    {style}
  >
    {#if children}{@render children()}{:else}<CheckIcon />{/if}
  </span>
{/if}
