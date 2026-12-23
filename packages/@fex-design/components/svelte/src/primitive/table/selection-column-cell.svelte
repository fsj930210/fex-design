<script lang="ts">
  import {
    CheckboxRoot,
    CheckboxControl,
    CheckboxIndicator,
  } from "../checkbox";
  import { Radio, RadioGroup } from "../radio";
  import type { Snippet } from "svelte";
  import type {
    SelectionCheckboxProps,
    SelectionRowInfo,
  } from "@fex-design/core/table/use-table-options";

  interface Props {
    row: any;
    type: "checkbox" | "radio";
    ariaLabel: string;
    getCheckboxProps?:
      | ((row: SelectionRowInfo) => SelectionCheckboxProps | undefined)
      | undefined;
    cell?:
      | ((row: SelectionRowInfo, checked: boolean) => Snippet | undefined)
      | undefined;
  }

  let { row, type, ariaLabel, getCheckboxProps, cell }: Props = $props();

  const rowInfo = $derived.by(() => ({
    id: row.id,
    index: row.index,
    original: row.original,
  }));

  const state = $derived.by(() => {
    void row?.table?.store?.get?.();
    const extra = getCheckboxProps?.(rowInfo);
    return {
      extra,
      disabled: extra?.disabled ?? !row.getCanSelect(),
      label: extra?.label ?? `${ariaLabel} ${row.id}`,
      checked: row.getIsSelected(),
      some: row.getIsSomeSelected(),
    };
  });

  const custom = $derived(cell?.(rowInfo, state.checked));
</script>

{#if custom}
  {@render custom()}
{:else if type === "checkbox"}
  <CheckboxRoot>
    <CheckboxControl
      aria-label={state.label}
      title={state.extra?.title}
      disabled={state.disabled}
      checked={state.checked}
      indeterminate={state.some && !state.checked}
      onchange={(event) => row.getToggleSelectedHandler()(event)}
    />
    <CheckboxIndicator />
  </CheckboxRoot>
{:else}
  <RadioGroup
    aria-label={ariaLabel}
    orientation="horizontal"
    value={state.checked ? row.id : ""}
    disabled={state.disabled}
    onChange={() => row.toggleSelected(true)}
  >
    <Radio
      value={row.id}
      aria-label={state.label}
      title={state.extra?.title}
    />
  </RadioGroup>
{/if}
