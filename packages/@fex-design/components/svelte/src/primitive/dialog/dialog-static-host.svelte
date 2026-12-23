<script lang="ts">
  import { dialogMessageClassName } from "@fex-design/components-styles/dialog";
  import { onDestroy } from "svelte";
  import type { DialogRequestInstance } from "@fex-design/core/dialog/create-dialog-request-host";
  import type { DialogStaticButtonProps, DialogStaticContent } from "./dialog-static";
  import { Button } from "../button";
  import Dialog from "./dialog.svelte";
  import DialogPortal from "./dialog-portal.svelte";
  import DialogOverlay from "./dialog-overlay.svelte";
  import DialogContent from "./dialog-content.svelte";
  import DialogHeader from "./dialog-header.svelte";
  import DialogTitle from "./dialog-title.svelte";
  import DialogBody from "./dialog-body.svelte";
  import DialogFooter from "./dialog-footer.svelte";
  import DialogClose from "./dialog-close.svelte";

  let {
    request,
  }: {
    request: DialogRequestInstance<{
      content: DialogStaticContent;
      okBtnProps?: DialogStaticButtonProps;
    }>;
  } = $props();

  let state = $state(request.getSnapshot());
  const unsubscribe = request.subscribe(() => {
    state = request.getSnapshot();
  });
  onDestroy(unsubscribe);

  const kind = request.kind;
  const title = $derived(
    state.options.title ?? (kind === "alert" ? "提示" : "确认操作"),
  );
  const closable = $derived(
    (state.options.closable ?? kind === "confirm") && !state.pending,
  );
</script>

<Dialog
  open={state.open}
  closeOnEscape={false}
  closeOnOverlayClick={false}
  onOpenChange={(open) => {
    if (!open) void request.cancel();
  }}
>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent class={dialogMessageClassName}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        {#if closable}
          <DialogClose class="pointer-events-auto" />
        {/if}
      </DialogHeader>
      <DialogBody>
        {#if typeof state.options.content === "function"}{@render state.options.content()}{:else}<p
            >
            {state.options.content}
          </p>{/if}
      </DialogBody>
      <DialogFooter>
        {#if kind === "confirm"}<Button
            {...state.options.cancelBtnProps}
            type="button"
            disabled={state.pending || state.options.cancelBtnProps?.disabled}
            onclick={() => void request.cancel()}
            >{#if state.options.cancelBtnProps?.children}{@render state.options.cancelBtnProps.children()}{:else}取消{/if}</Button
          >{/if}<Button
          variant="solid"
          color="primary"
          {...state.options.okBtnProps}
          type="button"
          disabled={state.pending || state.options.okBtnProps?.disabled}
          onclick={() => void request.confirm()}
          >{#if state.options.okBtnProps?.children}{@render state.options.okBtnProps.children()}{:else}确定{/if}</Button
        >
      </DialogFooter>
    </DialogContent>
  </DialogPortal>
</Dialog>
