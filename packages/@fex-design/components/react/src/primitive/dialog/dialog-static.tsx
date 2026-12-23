import { useSyncExternalStore } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import {
  createDialogRequestHost,
  type DialogRequestHost,
  type DialogRequestInstance,
  type DialogRequestOptions,
  type DialogRequestHandle,
} from '@fex-design/core/dialog/create-dialog-request-host'
import { dialogMessageClassName } from '@fex-design/components-styles/dialog'
import { Button } from '../button'
import { DialogBody } from './dialog-body'
import { DialogClose } from './dialog-close'
import { DialogContent } from './dialog-content'
import { DialogFooter } from './dialog-footer'
import { DialogHeader } from './dialog-header'
import { DialogOverlay } from './dialog-overlay'
import { DialogPortal } from './dialog-portal'
import { DialogRoot } from './dialog-root'
import { DialogTitle } from './dialog-title'

export type DialogStaticOptions = DialogRequestOptions<
  React.ReactNode,
  React.ComponentProps<typeof Button>
>

export type { DialogRequestHandle }

/**
 * 弹窗请求宿主的渲染适配：把 core 的请求状态渲染成 Primitive 部件树。
 *
 * 命令式 API 属于 Primitive 层：它是组件能力的直接暴露，不依赖 UI 的快捷封装。
 * 渲染只使用 Primitive 部件，UI 层通过转出本模块复用同一套实现。
 */
function renderRequest(
  request: DialogRequestInstance<DialogStaticOptions>,
  container: HTMLElement,
): Root {
  const root = createRoot(container)

  function Host() {
    const snapshot = useSyncExternalStore(request.subscribe, request.getSnapshot)
    const options = snapshot.options as DialogStaticOptions
    const kind = request.kind
    const title = options.title ?? (kind === 'alert' ? '提示' : '确认操作')
    const closable = options.closable ?? kind === 'confirm'
    return (
      <DialogRoot
        open={snapshot.open}
        closeOnEscape={false}
        closeOnOverlayClick={false}
        onOpenChange={(open) => {
          if (!open) void request.cancel()
        }}
      >
        <DialogPortal>
          <DialogOverlay />
          <DialogContent className={dialogMessageClassName}>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {closable && !snapshot.pending ? (
                <DialogClose className="pointer-events-auto" />
              ) : null}
            </DialogHeader>
            <DialogBody>{options.content}</DialogBody>
            <DialogFooter>
              {kind === 'confirm' && (
                <Button
                  {...options.cancelBtnProps}
                  type="button"
                  disabled={snapshot.pending || options.cancelBtnProps?.disabled}
                  onClick={() => void request.cancel()}
                >
                  {options.cancelBtnProps?.children ?? '取消'}
                </Button>
              )}
              <Button
                {...options.okBtnProps}
                type="button"
                variant="solid"
                color="primary"
                disabled={snapshot.pending || options.okBtnProps?.disabled}
                onClick={() => void request.confirm()}
              >
                {options.okBtnProps?.children ?? '确定'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    )
  }

  root.render(<Host />)
  return root
}

export const dialogRequestHost: DialogRequestHost<DialogStaticOptions> =
  createDialogRequestHost<DialogStaticOptions>({
    mount(request) {
      if (typeof document === 'undefined') {
        throw new Error('Dialog static methods require a browser')
      }
      const container = document.createElement('div')
      document.body.append(container)
      const root = renderRequest(request, container)
      const unsubscribe = request.subscribe(() => {
        if (request.getSnapshot().open) return
        unsubscribe()
        // 等待弹窗的关闭动画结束后再卸载，避免内容突然消失。
        setTimeout(() => {
          root.unmount()
          container.remove()
        }, 240)
      })
      // 句柄被销毁时（destroyAll）同样需要卸载渲染产物。
      const originalDestroy = request.handle.destroy
      request.handle.destroy = () => {
        originalDestroy()
        unsubscribe()
        root.unmount()
        container.remove()
      }
    },
  })

export function alert(options: DialogStaticOptions = { content: '' }) {
  return dialogRequestHost.show('alert', options)
}

export function confirm(options: DialogStaticOptions = { content: '' }) {
  return dialogRequestHost.show('confirm', options)
}

export function destroyAll() {
  dialogRequestHost.destroyAll()
}
