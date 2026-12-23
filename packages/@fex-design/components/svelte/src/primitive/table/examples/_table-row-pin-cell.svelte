<script lang="ts">
  import { Button } from '@fex-design/svelte/ui/button'
  import PinIcon from '../../../icons/pin.svelte'
  import PinOffIcon from '../../../icons/pin-off.svelte'

  let { row }: { row: any } = $props()

  const pinned = $derived(row.getIsPinned())
</script>

<Button
  variant="text"
  size="icon-sm"
  aria-label={pinned ? `Unpin ${row.original.name}` : `Pin ${row.original.name} to top`}
  data-pinned={pinned || undefined}
  class={pinned ? 'text-foreground' : 'text-muted-foreground'}
  onclick={() => row.pin(pinned ? false : 'top')}
>
  {#if pinned}
    <PinIcon class="size-4" />
  {:else}
    <PinOffIcon class="size-4" />
  {/if}
</Button>
