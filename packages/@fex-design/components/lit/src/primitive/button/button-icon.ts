import { buttonIconClassName } from '@fex-design/components-styles/button'
import { html, nothing, unsafeCSS } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { LightDomElement, syncHostAttribute } from '../../shared/light-dom'
import { resolvePartClass } from '../../shared/classes'
import { partFillStyles } from '../../shared/part-fill'
import { hostStateResetStyles } from '../../shared/host-state-reset'
import { buttonShadowStyles } from './button.styles'

/**
 * Primitive ButtonIcon（双模式）。
 *
 * - light：`<primitive-button-icon>` 宿主自身是 span，用户 class 合并到宿主；
 * - shadow：内部 `<span part="icon">` 承担样式，`icon-class` / `classes.icon` 覆盖。
 */
@customElement('primitive-button-icon')
export class ButtonIcon extends LightDomElement {
  /** 与 Button / ButtonGroup 共享同一份精确编译 CSS（同一 CSSResult，同一 sheet）。 */
  static override styles = [unsafeCSS(buttonShadowStyles), partFillStyles, hostStateResetStyles]

  /** 图标在按钮中的默认位置；与 data-icon 同时提供时以 data-icon 为准。 */
  @property() placement: 'start' | 'end' = 'start'
  @property({ attribute: 'data-icon' }) dataIcon: string | undefined = undefined
  /** shadow 模式内部图标区域的附加 class。 */
  @property({ attribute: 'icon-class' }) iconClass = ''
  @property({ attribute: false }) classes: { icon?: string } = {}

  /** renderShadow 模板绑定已管理的 host 属性，不参与用户属性镜像。 */
  protected override managedShadowAttributes = new Set(['data-icon'])

  private extraClass: string | undefined = undefined

  /**
   * 组合方（UI 层）注入的附加 class，与组件 class、用户 class 合并输出。
   * 部件样式的归属权保持在 ButtonIcon 内，避免组合方覆盖部件样式。
   */
  applyExtraClass(value: string | undefined): void {
    if (this.extraClass === value) return
    this.extraClass = value
    this.requestUpdate()
  }

  protected override updated(): void {
    this.registerShadowClasses(
      resolvePartClass(
        buttonIconClassName(),
        this.extraClass,
        this.userClass,
        this.iconClass,
        this.classes.icon,
      ),
    )
    this.mirrorUserAttributes()
    this.applySemanticClass(
      resolvePartClass(buttonIconClassName(), this.extraClass, this.userClass, this.iconClass),
    )
    syncHostAttribute(
      this,
      'data-icon',
      this.dataIcon ?? (this.placement === 'end' ? 'inline-end' : 'inline-start'),
    )
  }

  protected override renderShadow(): unknown {
    return html`<span
      class=${resolvePartClass(
        buttonIconClassName(),
        this.extraClass,
        this.userClass,
        this.iconClass,
        this.classes.icon,
      )}
      style=${this.userStyle || nothing}
      part="icon"
      data-icon=${this.dataIcon ?? (this.placement === 'end' ? 'inline-end' : 'inline-start')}
    ><slot></slot></span>`
  }
}
