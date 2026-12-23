<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { menuContentClassName, menuRootClassName } from "@fex-design/components-styles/menu";
  import { popoverMenuContentClassName } from "@fex-design/components-styles/popover";
  import { readableCoreStore } from "@fex-design/svelte/stores/core-store";
  import { cn } from "@fex-design/utils";
  import { getContext } from "svelte";
  import { PopoverContent } from "../popover";
  import {
    contextMenuContextKey,
    type ContextMenuContext,
  } from "./context";

  let {
    children,
    class: className,
    ref = $bindable(null),
    ...rest
  }: HTMLAttributes<HTMLDivElement> & {
    ref?: HTMLDivElement | null;
  } = $props();
  const context = getContext<ContextMenuContext>(contextMenuContextKey);
  const snapshot = readableCoreStore(context.controller.menu);
  // The floating host can mount independently. Keep the menu DOM binding on the current host.
  $effect(() => {
    if (ref) return context.controller.bindContent(ref);
  });
</script>

<PopoverContent
  {...rest}
  bind:ref
  role="menu"
  class={cn(
    popoverMenuContentClassName,
    menuRootClassName({ size: $snapshot.size, color: "none" }),
    menuContentClassName({ layout: "vertical", background: "none" }),
    className,
  )}
>
  {@render children?.()}
</PopoverContent>
