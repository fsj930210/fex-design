export { default as DialogRoot } from './dialog-root.vue'
export { default as DialogClose } from './dialog-close.vue'
export { default as DialogContent } from './dialog-content.vue'
export { DialogBody, DialogFooter, DialogHeader, DialogTitle } from './dialog-parts'
export { default as DialogOverlay } from './dialog-overlay.vue'
export { default as DialogPortal } from './dialog-portal.vue'
export { default as DialogTrigger } from './dialog-trigger.vue'
export { default as DialogFullscreenToggle } from './dialog-fullscreen-toggle.vue'
export type { DialogRootProps } from './context'
export type {
  DialogChangeInfo,
  DialogOptions,
} from '@fex-design/core/dialog/create-dialog-controller'

export { default as DialogActions } from './dialog-actions.vue'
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
