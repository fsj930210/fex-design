<script lang="ts">
  import { menuItemLabelClassName } from "@fex-design/components-styles/menu";
  import PinIcon from "../../icons/pin.svelte";
  import CheckIcon from "../../icons/check.svelte";
  import { MenuItem, SubMenu, SubMenuContent, SubMenuTrigger } from "../menu";

  const pinOptions = [
    { value: "none", label: "No Pin" },
    { value: "start", label: "Pin Left" },
    { value: "end", label: "Pin Right" },
  ] as const;

  let { column }: { column: any } = $props();

  const state = $derived.by(() => {
    void column?.table?.store?.get?.();
    const pinned = (column?.getIsPinned?.() ?? false) as
      | false
      | "start"
      | "end";
    return {
      current: pinned || "none",
      canPin: Boolean(column?.getCanPin?.()),
    };
  });

  function select(value: "none" | "start" | "end") {
    column?.pin?.(value === "none" ? false : value);
  }
</script>

<SubMenu value="pin">
  <SubMenuTrigger disabled={!state.canPin}>
    <PinIcon
      class="size-4 shrink-0"
      aria-hidden="true"
    />
    <span class={menuItemLabelClassName}>Pin column</span>
  </SubMenuTrigger>
  <SubMenuContent>
    {#each pinOptions as { value, label } (value)}
      <MenuItem
        value={`pin-${value}`}
        disabled={!state.canPin || value === state.current}
        onclick={() => select(value)}
      >
        <span class={menuItemLabelClassName}>{label}</span>
        {#if value === state.current}
          <CheckIcon class="size-4 shrink-0" aria-hidden="true" />
        {/if}
      </MenuItem>
    {/each}
  </SubMenuContent>
</SubMenu>
