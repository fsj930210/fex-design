export { DialogRoot, type DialogRootProps } from './dialog-root'
export {
  DialogTrigger,
  type DialogTriggerProps,
  type DialogTriggerRenderProps,
} from './dialog-trigger'
export { DialogPortal, type DialogPortalProps } from './dialog-portal'
export { DialogOverlay, type DialogOverlayProps } from './dialog-overlay'
export { DialogContent, type DialogContentProps } from './dialog-content'
export { DialogHeader, type DialogHeaderProps } from './dialog-header'
export { DialogTitle, type DialogTitleProps } from './dialog-title'
export { DialogBody, type DialogBodyProps } from './dialog-body'
export { DialogFooter, type DialogFooterProps } from './dialog-footer'
export { DialogClose, type DialogCloseProps, type DialogCloseRenderProps } from './dialog-close'
export {
  DialogFullscreenToggle,
  type DialogFullscreenToggleProps,
} from './dialog-fullscreen-toggle'
export { useDialog } from './dialog-context'
export type {
  DialogChangeInfo,
  DialogOptions,
} from '@fex-design/core/dialog/create-dialog-controller'

export { DialogActions, type DialogActionsProps } from './dialog-actions'
export {
  dialogRequestHost,
  alert,
  confirm,
  destroyAll,
  type DialogStaticOptions,
  type DialogRequestHandle,
} from './dialog-static'
