export { default as DialogRoot } from './dialog.svelte'
export { default as DialogTrigger } from './dialog-trigger.svelte'
export { default as DialogPortal } from './dialog-portal.svelte'
export { default as DialogOverlay } from './dialog-overlay.svelte'
export { default as DialogContent } from './dialog-content.svelte'
export { default as DialogHeader } from './dialog-header.svelte'
export { default as DialogTitle } from './dialog-title.svelte'
export { default as DialogBody } from './dialog-body.svelte'
export { default as DialogFooter } from './dialog-footer.svelte'
export { default as DialogClose } from './dialog-close.svelte'
export { default as DialogFullscreenToggle } from './dialog-fullscreen-toggle.svelte'
export type {
  DialogChangeInfo,
  DialogOptions,
} from '@fex-design/core/dialog/create-dialog-controller'

export { default as DialogActions } from './dialog-actions.svelte'
export {
  dialogRequestHost,
  alert,
  confirm,
  destroyAll,
  type DialogStaticOptions,
  type DialogStaticContent,
  type DialogStaticButtonProps,
  type DialogRequestHandle,
} from './dialog-static'
