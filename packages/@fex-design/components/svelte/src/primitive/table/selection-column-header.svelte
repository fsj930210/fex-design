<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    CheckboxRoot,
    CheckboxControl,
    CheckboxIndicator,
  } from "../checkbox";
  import type {
    SelectionCheckboxProps,
  } from "@fex-design/core/table/use-table-options";

  interface Props {
    table: any;
    type: "checkbox" | "radio";
    hideSelectAll: boolean;
    header?: Snippet | string | undefined;
    getHeaderCheckboxProps?:
      | (() => SelectionCheckboxProps | undefined)
      | undefined;
  }

  let { table, type, hideSelectAll, header, getHeaderCheckboxProps }: Props =
    $props();

  // 读一次 store 让模板跟随选择状态更新；选择列只会在注册了 rowSelection 的表上出现。
  const state = $derived.by(() => {
    void table?.store?.get?.();
    const extra = getHeaderCheckboxProps?.();
    return {
      extra,
      all: table.getIsAllRowsSelected(),
      some: table.getIsSomeRowsSelected(),
    };
  });
</script>

{#if header !== undefined}
  {#if typeof header === "string"}
    {header}
  {:else}
    {@render header()}
  {/if}
{:else if !(hideSelectAll || type === "radio")}
  <CheckboxRoot>
    <CheckboxControl
      aria-label={state.extra?.label ?? "Select all rows"}
      title={state.extra?.title}
      disabled={state.extra?.disabled}
      checked={state.all}
      indeterminate={state.some && !state.all}
      onchange={(event) => table.getToggleAllRowsSelectedHandler()(event)}
    />
    <CheckboxIndicator />
  </CheckboxRoot>
{/if}
