import { createApp, type VNodeChild } from 'vue'
import {
  createDialogRequestHost,
  type DialogRequestHost,
  type DialogRequestInstance,
  type DialogRequestOptions,
  type DialogRequestHandle,
} from '@fex-design/core/dialog/create-dialog-request-host'
import type { ButtonProps } from '../button'
import Host from './dialog-static-host.vue'

export type DialogStaticButtonProps = Omit<ButtonProps, 'onClick' | 'type' | 'hidden'> & {
  content?: string
}
export type DialogStaticContent = VNodeChild | (() => VNodeChild)
export type DialogStaticOptions = DialogRequestOptions<DialogStaticContent, DialogStaticButtonProps>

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
      const app = createApp(Host, { request })
      app.mount(container)
      const unsubscribe = request.subscribe(() => {
        if (request.getSnapshot().open) return
        unsubscribe()
        // 等待弹窗的关闭动画结束后再卸载，避免内容突然消失。
        setTimeout(() => {
          app.unmount()
          container.remove()
        }, 240)
      })
      const originalDestroy = request.handle.destroy
      request.handle.destroy = () => {
        originalDestroy()
        unsubscribe()
        app.unmount()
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
