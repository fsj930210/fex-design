<script lang="ts">
  import { Button } from "@fex-design/svelte/ui/button";
  import { Slider } from "@fex-design/svelte/ui/slider";

  let {
    value,
    onChange,
    close,
  }: {
    value?: unknown;
    onChange: (value: unknown) => void;
    close: () => void;
    column?: any;
    meta?: any;
  } = $props();

  const minimum = $derived(typeof value === "number" ? value : 0);
</script>

<div class="w-52 space-y-3 p-1 pb-2">
  <div class="flex items-center justify-between gap-3 px-1 text-xs">
    <span class="text-muted-foreground">Minimum progress</span>
    <span class="font-medium tabular-nums">{minimum}%</span>
  </div>
  <Slider
    class="px-2"
    value={minimum}
    min={0}
    max={100}
    step={5}
    onChange={(next) => onChange(Array.isArray(next) ? (next[0] ?? 0) : next)}
  />
  <div class="flex gap-2">
    {#if value !== undefined}
      <Button
        type="button"
        variant="text"
        size="sm"
        class="flex-1"
        onclick={() => onChange(undefined)}
      >
        Reset
      </Button>
    {/if}
    <Button type="button" variant="outlined" size="sm" class="flex-1" onclick={close}>
      Done
    </Button>
  </div>
</div>
