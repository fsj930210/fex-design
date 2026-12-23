<script lang="ts">
  import PinIcon from "@fex-design/svelte/icons/pin.svelte";
  import PinOffIcon from "@fex-design/svelte/icons/pin-off.svelte";
  import { Button } from "@fex-design/svelte/ui/button";

  let { row, pinned }: { row: any; pinned: boolean } = $props();
</script>

<Button
  variant="text"
  size="icon-sm"
  aria-label={pinned ? `Unpin ${row.original.name}` : `Pin ${row.original.name} to top`}
  data-pinned={pinned || undefined}
  class={pinned ? "text-foreground" : "text-muted-foreground"}
  onclick={() => row.pin(pinned ? false : "top")}
>
  {#if pinned}
    <PinIcon class="size-4" />
  {:else}
    <PinOffIcon class="size-4" />
  {/if}
</Button>
