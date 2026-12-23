import { NgTemplateOutlet } from '@angular/common'
import { dialogMessageClassName } from '@fex-design/components-styles/dialog'
import { ChangeDetectionStrategy, Component, Input, signal, TemplateRef } from '@angular/core'
import type { OnDestroy } from '@angular/core'
import type { DialogRequestInstance } from '@fex-design/core/dialog/create-dialog-request-host'
import type { DialogStaticOptions } from './dialog-service'
import { DialogRoot, DialogPortal, DialogOverlay, DialogContent } from './dialog'
import { DialogHeader } from './dialog'
import { DialogTitle } from './dialog'
import { DialogBody } from './dialog'
import { DialogFooter } from './dialog'
import { Button } from '../button'

type Request = DialogRequestInstance<DialogStaticOptions>

/**
 * Primitive 层的命令式弹窗宿主：用 Primitive 部件渲染请求状态。
 */
@Component({
  selector: 'div[dialogStaticHost]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DialogRoot,
    DialogPortal,
    DialogOverlay,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogBody,
    DialogFooter,
    Button,
    NgTemplateOutlet,
  ],
  template: `
    <div
      dialog
      [open]="state().open"
      [closeOnEscape]="false"
      [closeOnOverlayClick]="false"
      (openChange)="onOpenChange($event)"
    >
      <div dialogPortal>
        <div dialogOverlay></div>
        <div dialogContent class="{{ messageClassName }}">
          <div dialogHeader>
            <div dialogTitle>
              {{ state().options.title ?? (request.kind === 'alert' ? '提示' : '确认操作') }}
            </div>
          </div>
          <div dialogBody>
            @if (contentTemplate; as template) {
              <ng-container [ngTemplateOutlet]="template" />
            } @else {
              <p>{{ contentText }}</p>
            }
          </div>
          <div dialogFooter class="flex items-center justify-end gap-2">
            @if (request.kind === 'confirm') {
              <button
                button
                type="button"
                [variant]="state().options.cancelBtnProps?.variant ?? 'outlined'"
                [color]="state().options.cancelBtnProps?.color"
                [disabled]="state().pending || (state().options.cancelBtnProps?.disabled ?? false)"
                (click)="request.cancel()"
              >
                {{ state().options.cancelBtnProps?.content ?? '取消' }}
              </button>
            }
            <button
              button
              type="button"
              [variant]="state().options.okBtnProps?.variant ?? 'solid'"
              [color]="state().options.okBtnProps?.color ?? 'primary'"
              [disabled]="state().pending || (state().options.okBtnProps?.disabled ?? false)"
              (click)="request.confirm()"
            >
              {{ state().options.okBtnProps?.content ?? '确定' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DialogStaticHost implements OnDestroy {
  readonly messageClassName = dialogMessageClassName
  readonly state = signal<ReturnType<Request['getSnapshot']>>({
    open: true,
    pending: false,
    error: '',
    options: { content: '' },
  })
  private unsubscribe?: () => void
  private current!: Request
  @Input({ required: true })
  set request(request: Request) {
    this.unsubscribe?.()
    this.current = request
    this.state.set(request.getSnapshot())
    this.unsubscribe = request.subscribe(() => this.state.set(request.getSnapshot()))
  }
  get request() {
    return this.current
  }
  get contentTemplate(): TemplateRef<unknown> | null {
    const content = this.state().options.content
    return content instanceof TemplateRef ? content : null
  }
  get contentText(): string {
    const content = this.state().options.content
    return typeof content === 'string' ? content : ''
  }
  onOpenChange(event: unknown) {
    const open = Array.isArray(event) ? event[0] : event
    if (!open) void this.request.cancel()
  }
  ngOnDestroy() {
    this.unsubscribe?.()
  }
}
