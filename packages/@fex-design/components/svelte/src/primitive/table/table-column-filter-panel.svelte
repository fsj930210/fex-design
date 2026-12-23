<script lang="ts" generics="TFeatures extends TableFeatures">
  import type { TableFeatures } from "@tanstack/svelte-table";
  import { buttonClassName } from "@fex-design/components-styles/button";
  import { cn } from "@fex-design/utils";
  import FunnelIcon from "../../icons/funnel.svelte";
  import { Button } from "../button";
  import { InputControl, InputRoot } from "../input";
  import { Popover, PopoverContent, PopoverPortal, PopoverTrigger } from "../popover";
  import { SelectContent, SelectRoot } from "../select";
  import { isColumnFilterActive } from "./helpers/table-filter-state";
  import type {
    TableColumnFilterMeta,
    TableColumnFilterPanelProps,
  } from "./table-column-filter-panel.types";

  let {
    column,
    trigger,
    classNames,
    styles,
    placement = "bottomLeft",
  }: TableColumnFilterPanelProps<TFeatures> = $props();

  const meta = $derived(
    (column.columnDef as any)?.meta?.filter as
      | TableColumnFilterMeta<TFeatures>
      | undefined,
  );

  const model = $derived.by(() => {
    const api = column as any;
    void api.table?.store?.get?.();
    if (!meta || !api.getCanFilter?.()) return null;
    const activeValue = api.getFilterValue?.();
    const value = activeValue === undefined ? meta.defaultValue : activeValue;
    const active = isColumnFilterActive(activeValue);
    const multiple = meta.type === "checkbox-select";
    const selectedValues = multiple
      ? Array.isArray(value)
        ? value
        : value === undefined
          ? []
          : [value]
      : value;
    return { meta, activeValue, value, active, multiple, selectedValues };
  });

  function applyFilter(nextValue: unknown, close?: () => void) {
    (column as any).setFilterValue?.(
      isColumnFilterActive(nextValue) ? nextValue : undefined,
    );
    // 单选一次即定，选完收起；多选保持打开。
    if (model?.meta.type === "radio-select") close?.();
  }

  function handleInputKeydown(event: KeyboardEvent, close: () => void) {
    // 输入实时生效，Enter 确认并收起；输入法组合中的 Enter 不当作确认。
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    close();
  }
</script>

{#if model}
  <Popover {placement}>
    {#snippet children(popoverState)}
      <PopoverTrigger>
        {#snippet children(binding)}
          <button
            {...binding.props}
            use:binding.action
            type="button"
            data-slot="button"
            data-variant="text"
            aria-label={model.active ? "Filter column (active)" : "Filter column"}
            data-active={model.active ? "true" : undefined}
            class={cn(
              buttonClassName({ variant: "text" }),
              "inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary",
              classNames?.trigger,
            )}
            style={styles?.trigger}
          >
            {#if trigger !== undefined}
              {#if typeof trigger === "string"}
                {trigger}
              {:else}
                {@render trigger()}
              {/if}
            {:else if model.meta.filterIcon !== undefined}
              {#if typeof model.meta.filterIcon === "string"}
                {model.meta.filterIcon}
              {:else}
                {@render model.meta.filterIcon()}
              {/if}
            {:else}
              <FunnelIcon
                class={cn("size-3.5", model.active && "fill-current")}
                aria-hidden="true"
              />
            {/if}
          </button>
        {/snippet}
      </PopoverTrigger>
      <!-- 挂到 body：TableRoot 在 overflow: auto 里滚，就地渲染会在第一行被裁切、定位也相对错层。 -->
      <PopoverPortal>
        <PopoverContent
          class={cn("min-w-52", classNames?.content)}
          style={styles?.content}
        >
          {#if model.meta.type === "custom"}
            {#if model.meta.popup}
              {@const Popup = model.meta.popup}
              <Popup
                {column}
                value={model.value}
                onChange={(nextValue) => applyFilter(nextValue, popoverState.close)}
                close={popoverState.close}
                meta={model.meta}
              />
            {/if}
          {:else if model.meta.type === "input"}
            <InputRoot
              value={String(model.value ?? "")}
              onChange={(nextValue) => applyFilter(nextValue)}
              class={classNames?.input}
              style={styles?.input}
            >
              <InputControl
                aria-label="Filter value"
                placeholder="Filter"
                onkeydown={(event) => handleInputKeydown(event, popoverState.close)}
              />
            </InputRoot>
          {:else}
            <SelectRoot
              popover={false}
              multiple={model.multiple}
              options={(model.meta.options ?? []) as any}
              value={model.selectedValues as any}
              onChange={(nextValue) => applyFilter(nextValue, popoverState.close)}
            >
              <SelectContent
                class="min-w-0 max-h-none z-auto rounded-none border-0 bg-transparent p-0 shadow-none"
                listProps={{
                  class: cn("max-h-none p-0", classNames?.list),
                  style: styles?.list,
                }}
              >
                {#snippet option(selectOption, _state)}
                  {@const raw = (model.meta.options ?? []).find(
                    (item) => item.value === selectOption.value,
                  )}
                  {#if raw}
                    {#if typeof raw.label === "string"}
                      {raw.label}
                    {:else}
                      {@render raw.label()}
                    {/if}
                  {:else}
                    {selectOption.label}
                  {/if}
                {/snippet}
              </SelectContent>
            </SelectRoot>
          {/if}
        </PopoverContent>
      </PopoverPortal>
    {/snippet}
  </Popover>
{/if}
