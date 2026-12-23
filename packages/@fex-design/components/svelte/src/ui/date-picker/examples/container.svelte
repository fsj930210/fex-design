<script lang="ts">
  import { DatePicker } from "@fex-design/svelte/ui/date-picker";
  let open = $state(true);
</script>

<div
  class="flex flex-col items-start gap-2 data-[open=false]:[&_[data-slot=date-picker-content]]:hidden"
  data-open={open ? "true" : "false"}
>
  <DatePicker popover={false} {open} onOpenChange={(next) => (open = next)} />
</div>
