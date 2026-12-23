<script lang="ts" generics="TPayload = unknown">
  import { createContextMenuController } from "@fex-design/core/overlay/context-menu/create-context-menu-controller";
  import type { ContextMenuOptions } from "@fex-design/core/overlay/context-menu/types";
  import type { Snippet } from "svelte";
  import { onDestroy, setContext } from "svelte";
  import { readableCoreStore } from "@fex-design/svelte/stores/core-store";
  import {
    contextMenuContextKey,
    type ContextMenuContext,
  } from "./context";
  import { popoverContextKey } from "../popover/popover-context";
  import { menuKey, menuLevelKey, subMenuKey } from "../menu/context";

  let {
    children,
    open,
    defaultOpen = false,
    popoverProps,
    menuProps,
    closeOnSelect,
    onOpenChange,
    ...rest
  }: Omit<ContextMenuOptions<TPayload>, "onOpenChange"> & {
    children?: Snippet;
    onOpenChange?: ContextMenuOptions<TPayload>["onOpenChange"];
  } = $props();
  // svelte-ignore state_referenced_locally -- defaultOpen is intentionally read once for uncontrolled initial state.
  function createOptions(): ContextMenuOptions<TPayload> {
    return {
      ...rest,
      open,
      defaultOpen,
      popoverProps,
      menuProps,
      closeOnSelect,
      onOpenChange(nextOpen, info) {
        onOpenChange?.(nextOpen, info);
      },
    };
  }

  const controller = createContextMenuController<TPayload>(createOptions());
  const snapshot = readableCoreStore(controller);
  const overlaySnapshot = readableCoreStore(controller.overlay);
  $effect(() => controller.setOptions(createOptions()));
  setContext(contextMenuContextKey, {
    controller,
    snapshot,
  } satisfies ContextMenuContext<TPayload>);
  setContext(popoverContextKey, {
    overlay: controller.overlay,
    snapshot: overlaySnapshot,
    arrowElement: { current: null },
    contentElement: { current: null },
    triggerElement: { current: null },
    hoverAncestors: controller.overlay.ancestors,
  });
  setContext(menuKey, controller.dom);
  setContext(menuLevelKey, undefined);
  setContext(subMenuKey, undefined);
  onDestroy(() => controller.destroy());
</script>

{@render children?.()}
