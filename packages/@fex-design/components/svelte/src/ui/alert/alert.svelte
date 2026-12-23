<script lang="ts">
  import type {
    AlertClassNames,
    AlertOptions,
    AlertStyles,
  } from "@fex-design/core/alert/types";
  import { alertCloseClassName } from "@fex-design/components-styles/alert";
  import { cn } from "@fex-design/utils";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import CircleCheckIcon from "@fex-design/svelte/icons/circle-check.svelte";
  import XIcon from "@fex-design/svelte/icons/x.svelte";
  import CircleXIcon from "@fex-design/svelte/icons/circle-x.svelte";
  import InfoIcon from "@fex-design/svelte/icons/info.svelte";
  import TriangleAlertIcon from "@fex-design/svelte/icons/triangle-alert.svelte";
  import PrimitiveAlert from "@fex-design/svelte/primitive/alert/alert.svelte";
  import PrimitiveAlertIcon from "@fex-design/svelte/primitive/alert/alert-icon.svelte";
  import PrimitiveAlertContent from "@fex-design/svelte/primitive/alert/alert-content.svelte";
  import PrimitiveAlertTitle from "@fex-design/svelte/primitive/alert/alert-title.svelte";
  import PrimitiveAlertDescription from "@fex-design/svelte/primitive/alert/alert-description.svelte";
  import PrimitiveAlertAction from "@fex-design/svelte/primitive/alert/alert-action.svelte";

  interface Props
    extends Omit<HTMLAttributes<HTMLDivElement>, "title">, AlertOptions {
    title?: Snippet;
    description?: Snippet;
    children?: Snippet;
    showIcon?: boolean;
    icon?: Snippet;
    action?: Snippet;
    closable?: boolean;
    closeIcon?: Snippet;
    onClose?: (event: MouseEvent) => void;
    classNames?: AlertClassNames;
    styles?: AlertStyles<string>;
  }
  let {
    type = "info",
    variant = "filled",
    title,
    description,
    children,
    showIcon = false,
    icon,
    action,
    closable = false,
    closeIcon,
    onClose,
    class: className,
    style,
    classNames,
    styles,
    ...rest
  }: Props = $props();
  let visible = $state(true);

  function close(event: MouseEvent) {
    onClose?.(event);
    if (!event.defaultPrevented) visible = false;
  }
</script>

{#if visible}
  <PrimitiveAlert
    {...rest}
    {type}
    {variant}
    class={cn(className, classNames?.root)}
    style={[style, styles?.root].filter(Boolean).join(";")}
  >
    {#if showIcon}
      <PrimitiveAlertIcon
        aria-hidden="true"
        class={classNames?.icon}
        style={styles?.icon}
      >
        {#if icon}
          {@render icon()}
        {:else if type === "success"}
          <CircleCheckIcon />
        {:else if type === "warning"}
          <TriangleAlertIcon />
        {:else if type === "error"}
          <CircleXIcon />
        {:else}
          <InfoIcon />
        {/if}
      </PrimitiveAlertIcon>
    {/if}
    <PrimitiveAlertContent class={classNames?.content} style={styles?.content}>
      {#if title}
        <PrimitiveAlertTitle class={classNames?.title} style={styles?.title}>
          {@render title()}
        </PrimitiveAlertTitle>
      {/if}
      {#if description}
        <PrimitiveAlertDescription
          class={classNames?.description}
          style={styles?.description}
        >
          {@render description()}
        </PrimitiveAlertDescription>
      {:else if children}
        <PrimitiveAlertDescription
          class={classNames?.description}
          style={styles?.description}
        >
          {@render children()}
        </PrimitiveAlertDescription>
      {/if}
    </PrimitiveAlertContent>
    {#if action}
      <PrimitiveAlertAction class={classNames?.action} style={styles?.action}>
        {@render action()}
      </PrimitiveAlertAction>
    {/if}
    {#if closable}
      <button
        type="button"
        aria-label="Close alert"
        data-slot="alert-close"
        class={cn(alertCloseClassName, classNames?.close)}
        style={styles?.close}
        onclick={close}
      >
        {#if closeIcon}
          {@render closeIcon()}
        {:else}
          <XIcon />
        {/if}
      </button>
    {/if}
  </PrimitiveAlert>
{/if}
