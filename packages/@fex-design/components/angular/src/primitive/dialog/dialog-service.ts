import type { ButtonColor, ButtonSize, ButtonVariant } from '@fex-design/core/button/types'
import {
  ApplicationRef,
  EnvironmentInjector,
  DestroyRef,
  Injectable,
  TemplateRef,
  createComponent,
  inject,
} from '@angular/core'
import {
  createDialogRequestHost,
  type DialogRequestHost,
  type DialogRequestInstance,
  type DialogRequestOptions,
  type DialogRequestHandle,
} from '@fex-design/core/dialog/create-dialog-request-host'
import { DialogStaticHost } from './dialog-static-host'

export interface DialogStaticButtonProps {
  content?: string
  disabled?: boolean
  loading?: boolean
  color?: ButtonColor
  variant?: ButtonVariant
  size?: ButtonSize
}
export type DialogStaticContent = string | TemplateRef<unknown>
export type DialogStaticOptions = DialogRequestOptions<DialogStaticContent, DialogStaticButtonProps>

export type { DialogRequestHandle }

/**
 * 命令式弹窗服务：请求逻辑在 core，本类只负责用 Primitive 部件渲染并挂载。
 *
 * 命令式能力属于 Primitive 层（组件能力的直接暴露）；UI 层不重复实现渲染宿主，
 * 避免两套 `alert` / `confirm` 共用 core 的全局请求表而互相干扰。
 */
@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly application = inject(ApplicationRef)
  private readonly environmentInjector = inject(EnvironmentInjector)
  private readonly destroyRef = inject(DestroyRef)
  private readonly active = new Set<() => void>()

  private readonly host: DialogRequestHost<DialogStaticOptions> = createDialogRequestHost<
    DialogStaticOptions
  >({
    mount: (request: DialogRequestInstance<DialogStaticOptions>) => {
      if (typeof document === 'undefined') {
        throw new Error('Dialog static methods require a browser')
      }
      const container = document.createElement('div')
      document.body.append(container)
      const component = createComponent(DialogStaticHost, {
        hostElement: container,
        environmentInjector: this.environmentInjector,
      })
      component.setInput('request', request)
      this.application.attachView(component.hostView)
      component.changeDetectorRef.detectChanges()
      let timer: ReturnType<typeof setTimeout> | undefined
      const dispose = () => {
        unsubscribe()
        if (timer !== undefined) clearTimeout(timer)
        this.active.delete(dispose)
        request.handle.close()
        this.application.detachView(component.hostView)
        component.destroy()
        container.remove()
      }
      const unsubscribe = request.subscribe(() => {
        if (request.getSnapshot().open) return
        unsubscribe()
        // 等待弹窗的关闭动画结束后再卸载，避免内容突然消失。
        timer = setTimeout(dispose, 240)
      })
      this.active.add(dispose)
    },
  })

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const dispose of [...this.active]) dispose()
    })
  }

  alert(options: DialogStaticOptions = { content: '' }): DialogRequestHandle<DialogStaticOptions> {
    return this.host.show('alert', options)
  }

  confirm(options: DialogStaticOptions = { content: '' }): DialogRequestHandle<DialogStaticOptions> {
    return this.host.show('confirm', options)
  }

  destroyAll(): void {
    this.host.destroyAll()
  }
}
