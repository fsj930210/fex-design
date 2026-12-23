import {
  createDialogRequest,
  destroyAllDialogRequests,
  type DialogRequestHandle,
  type DialogRequestOptions,
} from './create-dialog-request'

export type { DialogRequestHandle, DialogRequestOptions }

/**
 * 一个正在进行的弹窗请求，附带渲染所需的当前状态。
 *
 * 框架适配层据此渲染弹窗 DOM，不重新实现请求状态机。
 */
export interface DialogRequestInstance<TOptions extends DialogRequestOptions<unknown, unknown>> {
  kind: 'alert' | 'confirm'
  getSnapshot(): DialogRequestSnapshot<TOptions>
  subscribe(listener: () => void): () => void
  confirm(): Promise<void>
  cancel(): Promise<void>
  handle: DialogRequestHandle<TOptions>
}

export interface DialogRequestSnapshot<
  TOptions extends DialogRequestOptions<unknown, unknown> = DialogRequestOptions<unknown, unknown>,
> {
  open: boolean
  pending: boolean
  error: string
  options: TOptions
}

/**
 * 弹窗请求宿主：把 core 的请求状态映射为框架 DOM。
 *
 * 逻辑（状态机、Promise 结算、销毁）全部在 core；框架适配层只负责「怎么渲染」和「怎么挂载」。
 */
export interface DialogRequestHost<TOptions extends DialogRequestOptions<unknown, unknown>> {
  show(kind: 'alert' | 'confirm', options: TOptions): DialogRequestHandle<TOptions>
  destroyAll(): void
}

export interface DialogRequestHostAdapter<TOptions extends DialogRequestOptions<unknown, unknown>> {
  /** 挂载并显示一个请求。宿主负责在请求关闭后卸载自己的渲染产物。 */
  mount(request: DialogRequestInstance<TOptions>): void
}

/**
 * 创建一个弹窗请求宿主。
 *
 * 各框架实现 `mount`，把请求状态渲染成组件树并挂到页面；关闭与清理由宿主自行处理。
 */
export function createDialogRequestHost<TOptions extends DialogRequestOptions<unknown, unknown>>(
  adapter: DialogRequestHostAdapter<TOptions>,
): DialogRequestHost<TOptions> {
  return {
    show(kind, options) {
      const request = createDialogRequest(kind, options) as unknown as DialogRequestInstance<TOptions>
      adapter.mount(request)
      return request.handle
    },
    destroyAll() {
      destroyAllDialogRequests()
    },
  }
}
