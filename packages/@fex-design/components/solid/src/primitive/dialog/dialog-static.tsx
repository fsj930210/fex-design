import { createSignal, onCleanup } from 'solid-js'
import { render } from 'solid-js/web'
import {
  createDialogRequestHost,
  type DialogRequestHost,
  type DialogRequestInstance,
  type DialogRequestOptions,
  type DialogRequestHandle,
} from '@fex-design/core/dialog/create-dialog-request-host'
import { dialogMessageClassName } from '@fex-design/components-styles/dialog'
import type { JSX } from 'solid-js'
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
  JSX.Element,
  JSX.ButtonHTMLAttributes<HTMLButtonElement>
>

export type { DialogRequestHandle }

/**
 * 弹窗请求宿主的渲染适配：把 core 的请求状态渲染成 Primitive 部件树。
 *
 * 命令式 API 属于 Primitive 层：它是组件能力的直接暴露，不依赖 UI 的快捷封装。
 */
export const dialogRequestHost: DialogRequestHost<DialogStaticOptions> =
  createDialogRequestHost<DialogStaticOptions>({
    mount(request: DialogRequestInstance<DialogStaticOptions>) {
      if (typeof document === 'undefined') {
        throw new Error('Dialog static methods require a browser')
      }
      const container = document.createElement('div')
      document.body.append(container)

      function Host() {
        const [state, setState] = createSignal(request.getSnapshot())
        const unsubscribe = request.subscribe(() => setState(request.getSnapshot()))
        onCleanup(unsubscribe)
        const options = () => state().options as DialogStaticOptions
        const kind = request.kind
        const title = () => options().title ?? (kind === 'alert' ? '提示' : '确认操作')
        const closable = () => (options().closable ?? kind === 'confirm') && !state().pending
        return (
          <DialogRoot
            open={state().open}
            closeOnEscape={false}
            closeOnOverlayClick={false}
            onOpenChange={(open) => {
              if (!open) void request.cancel()
            }}
          >
            <DialogPortal>
              <DialogOverlay />
              <DialogContent class={dialogMessageClassName}>
                <DialogHeader>
                  <DialogTitle>{title()}</DialogTitle>
                  {closable() ? <DialogClose class="pointer-events-auto" /> : null}
                </DialogHeader>
                <DialogBody>{options().content}</DialogBody>
                <DialogFooter>
                  {kind === 'confirm' && (
                    <Button
                      {...options().cancelBtnProps}
                      type="button"
                      disabled={state().pending || options().cancelBtnProps?.disabled}
                      onClick={() => void request.cancel()}
                    >
                      {options().cancelBtnProps?.children ?? '取消'}
                    </Button>
                  )}
                  <Button
                    {...options().okBtnProps}
                    type="button"
                    variant="solid"
                    color="primary"
                    disabled={state().pending || options().okBtnProps?.disabled}
                    onClick={() => void request.confirm()}
                  >
                    {options().okBtnProps?.children ?? '确定'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </DialogPortal>
          </DialogRoot>
        )
      }

      const dispose = render(() => <Host />, container)
      const unsubscribe = request.subscribe(() => {
        if (request.getSnapshot().open) return
        unsubscribe()
        // 等待弹窗的关闭动画结束后再卸载，避免内容突然消失。
        setTimeout(() => {
          dispose()
          container.remove()
        }, 240)
      })
      const originalDestroy = request.handle.destroy
      request.handle.destroy = () => {
        originalDestroy()
        unsubscribe()
        dispose()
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
