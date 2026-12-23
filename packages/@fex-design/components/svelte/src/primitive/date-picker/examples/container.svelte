<script lang="ts">
  import {
    DatePickerRoot,
    DatePickerTrigger,
    DatePickerContent,
    DatePickerPanel,
    DatePickerFooter,
  } from "@fex-design/svelte/primitive/date-picker";
  let open = $state(true);
</script>

<div
  class="flex flex-col items-start gap-2 data-[open=false]:[&_[data-slot=date-picker-content]]:hidden"
  data-open={open ? "true" : "false"}
>
  <DatePickerRoot popover={false} {open} onOpenChange={(next) => (open = next)}>
    {#snippet children()}<DatePickerTrigger />
      <DatePickerContent>
        <DatePickerPanel />
        <DatePickerFooter />
      </DatePickerContent>{/snippet}
  </DatePickerRoot>
</div>
