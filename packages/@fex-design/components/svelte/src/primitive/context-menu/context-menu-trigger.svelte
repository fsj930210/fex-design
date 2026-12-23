<script lang="ts" generics="TPayload = unknown">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import type { PopoverController } from "@fex-design/core/popover/create-popover";
  import PopoverTrigger from "../popover/popover-trigger.svelte";
  import { getContext } from "svelte";
  import {
    popoverContextKey,
    type PopoverContext,
  } from "../popover/popover-context";
  import {
    contextMenuContextKey,
    type ContextMenuContext,
  } from "./context";

  type TriggerBinding = {
    action: (element: HTMLElement) => { destroy: () => void };
    props: HTMLButtonAttributes;
    state: ReturnType<PopoverController["getSnapshot"]>;
  };

  let {
    payload,
    children,
  }: { payload?: TPayload; children?: Snippet<[TriggerBinding]> } = $props();
  const { controller } = getContext<ContextMenuContext<TPayload>>(
    contextMenuContextKey,
  );
  const { snapshot: popoverSnapshot } = getContext<PopoverContext>(popoverContextKey);

  function openAt(event: MouseEvent | KeyboardEvent, x: number, y: number) {
    const element = event.currentTarget as HTMLElement;
    controller.openAt(
      { payload, element, clientX: x, clientY: y, event },
      {
        target: event.target,
        currentTarget: event.currentTarget,
        clientX: x,
        clientY: y,
        event,
        preventDefault: event.preventDefault.bind(event),
        stopPropagation: event.stopPropagation.bind(event),
      },
    );
  }
</script>

<PopoverTrigger>
  {#snippet children(trigger)}
    {@render children?.({
      action: trigger.action,
      props: {
        ...trigger.props,
        "aria-haspopup": "menu",
        oncontextmenu: (event: MouseEvent) => {
          if (!event.defaultPrevented) openAt(event, event.clientX, event.clientY);
        },
        onkeydown: (event: KeyboardEvent) => {
          trigger.props.onkeydown?.(
            event as KeyboardEvent & { currentTarget: EventTarget & HTMLButtonElement },
          );
          if (
            !event.defaultPrevented &&
            ((event.shiftKey && event.key === "F10") || event.key === "ContextMenu")
          ) {
            event.preventDefault();
            const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
            openAt(event, rect.left, rect.bottom);
          }
        },
      } satisfies HTMLButtonAttributes,
      state: $popoverSnapshot,
    })}
  {/snippet}
</PopoverTrigger>

