<script lang="ts">
  import { useTimePicker } from "./use-time-picker.svelte";
  import type {
    DisabledTime,
    TimePickerChangeDetails,
    TimeValue,
  } from "@fex-design/core/time-picker/types";
  import { getContext, setContext, type Snippet, type ComponentProps } from "svelte";
  import Popover from "../popover/popover.svelte";
  import {
    popoverContextKey,
    type PopoverContext,
  } from "../popover/popover-context";
  import { timePickerContextKey, type TimePickerContext } from "./context";

  interface Props extends Omit<
    ComponentProps<typeof Popover>,
    "children" | "disabled"
  > {
    value?: TimeValue | null | undefined;
    defaultValue?: TimeValue | null;
    popoverProps?: import("@fex-design/core/time-picker/types").TimePickerPopoverOptions;
    format?: string;
    onchange?: (
      value: TimeValue | null,
      details: TimePickerChangeDetails,
    ) => void;
    use12Hours?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    disabledTime?: DisabledTime | undefined;
    popover?: boolean | undefined;
    children?: Snippet;
  }

  let {
    value,
    defaultValue,
    format,
    popoverProps,
    onchange,
    use12Hours = false,
    disabled = false,
    readOnly = false,
    disabledTime,
    children,
    popover = true,
    ...rest
  }: Props = $props();
  const { controller, snapshot } = useTimePicker(() => ({
    value,
    defaultValue,
    format,
    use12Hours,
    disabled,
    readOnly,
    disabledTime,
    onChange: (next, details) => onchange?.(next, details),
  }));
  setContext(timePickerContextKey, {
    parentPopover: getContext<PopoverContext | undefined>(popoverContextKey),
    controller,
    snapshot,
    format: () => format ?? (use12Hours ? "hh:mm:ss A" : "HH:mm:ss"),
    use12Hours: () => use12Hours,
    disabled: () => disabled,
    readOnly: () => readOnly,
    disabledTime: () => disabledTime,
  } satisfies TimePickerContext);
</script>

{#if popover === false}
  {@render children?.()}
{:else}
  <Popover {...rest} {...popoverProps} {disabled} trigger={["focus", "click"]}
    >{@render children?.()}</Popover
  >
{/if}
