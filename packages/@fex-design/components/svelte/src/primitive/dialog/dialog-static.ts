import { mount, unmount, type Snippet } from 'svelte'
import {
  createDialogRequestHost,
  type DialogRequestHost,
  type DialogRequestInstance,
  type DialogRequestOptions,
  type DialogRequestHandle,
} from '@fex-design/core/dialog/create-dialog-request-host'
import type { ButtonProps } from '../button'
import Host from './dialog-static-host.svelte'

export type DialogStaticButtonProps = Omit<ButtonProps, 'onclick' | 'type' | 'hidden'>
export type DialogStaticContent = string | Snippet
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
      const instance = mount(Host, { target: container, props: { request } })
      const unsubscribe = request.subscribe(() => {
        if (request.getSnapshot().open) return
        unsubscribe()
        // 等待弹窗的关闭动画结束后再卸载，避免内容突然消失。
        setTimeout(() => {
          void unmount(instance)
          container.remove()
        }, 240)
      })
      const originalDestroy = request.handle.destroy
      request.handle.destroy = () => {
        originalDestroy()
        unsubscribe()
        void unmount(instance)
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
