<script lang="ts">
  import { sortableOverlayClassName } from "@fex-design/components-styles/sortable";
  import { cn } from "@fex-design/utils";
  import GripVerticalIcon from "../../icons/grip-vertical.svelte";

  let {
    label,
    count,
    style,
  }: { label: string; count?: string | undefined; style: string } =
    $props();

  function portalToBody(element: HTMLElement) {
    document.body.appendChild(element);
    return {
      destroy() {
        element.remove();
      },
    };
  }
</script>

<div
  use:portalToBody
  data-slot="table-columns-panel-overlay"
  class={cn(
    sortableOverlayClassName,
    "flex items-center gap-2 px-2 py-1.5 text-sm",
  )}
  style={`${style};width:auto;height:auto`}
>
  <GripVerticalIcon
    class="size-3.5 shrink-0 text-muted-foreground"
    aria-hidden="true"
  />
  <span class="min-w-0 flex-1 truncate">{label}</span>
  {#if count}
    <span class="shrink-0 text-[10px] tabular-nums text-muted-foreground">
      {count}
    </span>
  {/if}
</div>
