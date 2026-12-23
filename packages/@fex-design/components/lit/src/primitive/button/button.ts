import type { ButtonColor, ButtonVariant } from '@fex-design/core/button/types'
import { buttonClassName } from '@fex-design/components-styles/button'
import { cn } from '@fex-design/utils'
import { html, nothing, unsafeCSS } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import {
  LightDomElement,
  syncHostAttribute,
} from '../../shared/light-dom'
import { resolvePartClass } from '../../shared/classes'
import { partFillStyles } from '../../shared/part-fill'
import { hostStateResetStyles } from '../../shared/host-state-reset'
import { buttonShadowStyles } from './button.styles'
import type { ButtonClassMap, ButtonProps } from './button.types'

/**
 * Primitive Button（双模式）。
 *
 * - light：`<primitive-button>` 宿主自身即按钮，class / style 直接作用于宿主；
 * - shadow：内部 `<button part="button">` 承担外观，CSS 变量穿透，结构样式用
 *   `classes.button` / `button-class` 或 `::part(button)` 覆盖。
 *
 * 两种模式都保持 form-associated、原生键盘激活与相同 data-* 语义。
 */
@customElement('primitive-button')
export class Button extends LightDomElement {
  static override readonly formAssociated = true

  /**
   * 内置样式层：button 组件家族共享一份精确编译的 CSS（light 模式下
   * createRenderRoot 直接返回宿主，static styles 不会被 adopt）。
   * 用户覆盖样式由运行时过滤层追加（见 core/styles.ts）。
   */
  static override styles = [unsafeCSS(buttonShadowStyles), partFillStyles, hostStateResetStyles]

  protected readonly internals = this.attachInternals()

  @property() variant: ButtonVariant = 'outlined'
  @property() color: ButtonColor | undefined = undefined
  @property() type: 'button' | 'submit' | 'reset' = 'button'
  @property({ attribute: 'data-slot' }) dataSlot = 'button'
  @property({ type: Boolean, reflect: true }) disabled = false
  /** shadow 模式内部按钮的附加 class；light 模式等价于宿主 class。 */
  @property({ attribute: 'button-class' }) buttonClass = ''
  /** 结构化 class 覆盖；复杂组件逐步扩展 slot key。 */
  @property({ attribute: false }) classes: ButtonClassMap = {}

  /** renderShadow 模板绑定已管理的 host 属性，不参与用户属性镜像。 */
  protected override managedShadowAttributes = new Set([
    'data-slot',
    'data-variant',
    'data-color',
    'aria-disabled',
  ])

  override connectedCallback(): void {
    super.connectedCallback()
    if (!this.hasAttribute('role')) this.setAttribute('role', 'button')
    this.addEventListener('click', this.handleActivationClick)
    this.addEventListener('keydown', this.handleKeyDown)
    this.addEventListener('keyup', this.handleKeyUp)
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback()
    this.removeEventListener('click', this.handleActivationClick)
    this.removeEventListener('keydown', this.handleKeyDown)
    this.removeEventListener('keyup', this.handleKeyUp)
  }

  protected override updated(): void {
    if (this.isShadow) {
      // light 模式的 host 自带 inline-flex class；shadow 模式该 class 在内部按钮上，
      // host 需要同样的布局显示，否则在 flex 容器里宽度计算与 light 不一致。
      this.writeHostStyleProperty('display', 'inline-flex')
      // 登记内部按钮最终 class，供用户覆盖样式过滤层使用。
      this.registerShadowClasses(this.partClassName())
      // aria-pressed / data-effect 等用户语义属性镜像到内部按钮，
      // 让对应的变体 class（aria-pressed:*、data-[effect=*]:*）生效。
      this.mirrorUserAttributes()
    }
    this.applySemanticClass(cn(this.appearanceClassName(), this.userClass, this.buttonClass))
    syncHostAttribute(this, 'data-slot', this.dataSlot)
    syncHostAttribute(this, 'data-variant', this.variant)
    syncHostAttribute(this, 'data-color', this.color)
    syncHostAttribute(this, 'type', this.type)
    this.syncInteractiveState()
    this.syncAppearanceAttributes()
  }

  /** 组件自身的 class 输出；UI 层覆写以追加 size / effect。 */
  protected appearanceClassName(): string {
    return buttonClassName({ variant: this.variant, color: this.color })
  }

  /** shadow 模式内部按钮 class = base + 用户 class + 专用属性 + 组位置 + classes map。 */
  protected partClassName(): string {
    return resolvePartClass(
      this.appearanceClassName(),
      this.userClass,
      this.buttonClass,
      this.groupPositionClassName(),
      this.classes.button,
    )
  }

  /**
   * shadow 模式下按钮组的 connected 样式无法跨 shadow root 命中内部按钮，
   * 由 ButtonGroup 把组位置写到宿主 attribute，这里转成对应的圆角 class。
   */
  private groupPositionClassName(): string | undefined {
    if (!this.isShadow || this.getAttribute('data-group-connected') !== 'true') return undefined
    const orientation = this.getAttribute('data-group-orientation')
    const position = this.getAttribute('data-group-position')
    if (position === 'single' || !position) return undefined

    let radius: string
    if (orientation === 'vertical') {
      if (position === 'first') radius = 'rounded-t-md rounded-b-none'
      else if (position === 'last') radius = 'rounded-b-md rounded-t-none'
      else radius = 'rounded-none'
    } else {
      if (position === 'first') radius = 'rounded-s-md rounded-e-none'
      else if (position === 'last') radius = 'rounded-e-md rounded-s-none'
      else radius = 'rounded-none'
    }

    // 与 light 模式的 group CVA `-ms-px` / `-mt-px` 对齐。::slotted 在 Chrome
    // 对这里用的复合选择器不生效，改由内部按钮自己的 class 承担负边距。
    const offset =
      position === 'first'
        ? undefined
        : orientation === 'vertical'
          ? '-mt-px'
          : '-ms-px'
    return cn(radius, offset) || undefined
  }

  /** 额外语义属性同步钩子；UI 层覆写追加 data-size / data-effect / data-loading。 */
  protected syncAppearanceAttributes(): void {}

  /** 是否处于不可交互状态；UI 层在 loading 时同样视为禁用。 */
  protected isInteractionDisabled(): boolean {
    return this.disabled
  }

  protected override renderShadow(): unknown {
    return html`<button
      class=${this.partClassName()}
      style=${this.userStyle || nothing}
      part="button"
      type="button"
      data-slot=${this.dataSlot}
      data-variant=${this.variant}
      data-color=${this.color ?? nothing}
      ?disabled=${this.isInteractionDisabled()}
      aria-disabled=${this.isInteractionDisabled() ? 'true' : nothing}
    ><slot></slot></button>`
  }

  private syncInteractiveState(): void {
    const disabled = this.isInteractionDisabled()
    if (!this.isShadow) {
      syncHostAttribute(this, 'disabled', disabled)
      if (disabled) {
        this.removeAttribute('tabindex')
        this.setAttribute('aria-disabled', 'true')
        return
      }
      this.removeAttribute('aria-disabled')
      if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0')
      return
    }
    // shadow 模式内部原生 button 承担 disabled / aria-disabled。
    // 不能把 aria-disabled 留在 host：全局 [aria-disabled] 规则会给 host 再叠一层 opacity .5。
    syncHostAttribute(this, 'aria-disabled', null)
  }

  private readonly handleActivationClick = (event: Event): void => {
    if (this.isInteractionDisabled()) {
      event.stopImmediatePropagation()
      return
    }
    if (this.type === 'submit') this.internals.form?.requestSubmit(this)
    else if (this.type === 'reset') this.internals.form?.reset()
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.isShadow || this.isInteractionDisabled()) return
    if (event.key === 'Enter') {
      event.preventDefault()
      this.click()
    } else if (event.key === ' ') {
      event.preventDefault()
    }
  }

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    if (this.isShadow || this.isInteractionDisabled()) return
    if (event.key === ' ') {
      event.preventDefault()
      this.click()
    }
  }
}

export type { ButtonProps, ButtonClassMap }
