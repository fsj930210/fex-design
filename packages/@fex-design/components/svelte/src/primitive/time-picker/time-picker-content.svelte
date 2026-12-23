<script lang="ts">
  import { getContext } from "svelte";
  import { getTimePickerDirection } from "@fex-design/core/time-picker/scroll";
  import {
    popoverContextKey,
    type PopoverContext,
  } from "../popover/popover-context";
  import { cn } from "@fex-design/utils";
  import type { ComponentProps } from "svelte";
  import { PopoverContent } from "../popover";
  import { timePickerContextKey, type TimePickerContext } from "./context";
  let {
    class: className,
    style,
    children,
    ...rest
  }: ComponentProps<typeof PopoverContent> = $props();
  const context = getContext<TimePickerContext>(timePickerContextKey);
  const inheritedPopover = getContext<PopoverContext | undefined>(popoverContextKey);
  const popover = context.parentPopover !== inheritedPopover ? inheritedPopover : undefined;
  const dir = rest.dir ?? getTimePickerDirection(inheritedPopover?.triggerElement.current);
  const classes = cn("overflow-hidden p-0", className);
</script>

{#if popover}
  <PopoverContent
    {...rest}
    {dir}
    class={classes}
    style={[
      "width:var(--floating-reference-width);max-width:var(--floating-available-width);max-height:var(--floating-available-height)",
      style,
    ]
      .filter(Boolean)
      .join(";")}
  >
    {@render children?.()}
  </PopoverContent>
{:else}
  <div {...rest} {dir} class={classes} {style}>
    {@render children?.()}
  </div>
{/if}
