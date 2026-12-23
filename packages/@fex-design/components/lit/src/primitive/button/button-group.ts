import type { ButtonGroupOrientation, ButtonGroupOptions } from '@fex-design/core/button/types'
import { buttonGroupClassName } from '@fex-design/components-styles/button'
import { html, unsafeCSS } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import {
  LightDomElement,
  spacingAttributeConverter,
  syncHostAttribute,
} from '../../shared/light-dom'
import { resolvePartClass } from '../../shared/classes'
import { partFillStyles } from '../../shared/part-fill'
import { hostStateResetStyles } from '../../shared/host-state-reset'
import { buttonShadowStyles } from './button.styles'

/**
 * Primitive ButtonGroup（双模式）。
 *
 * - light：宿主即 div，共享样式的直接子代选择器可命中内部按钮；
 * - shadow：内部 `<div part="group"><slot></slot></div>`，组状态通过
 *   `data-group-*` 下发到子按钮（由 UI 层同步），不依赖跨 shadow root 的选择器。
 */
@customElement('primitive-button-group')
export class ButtonGroup extends LightDomElement {
  /** 与 Button / ButtonIcon 共享同一份精确编译 CSS（同一 CSSResult，同一 sheet）。 */
  static override styles = [unsafeCSS(buttonShadowStyles), partFillStyles, hostStateResetStyles]

  @property() orientation: ButtonGroupOrientation = 'horizontal'
  /** 按钮间距；为 0 时使用连接样式。数字按 px 处理，字符串原样作为 gap。 */
  @property({ converter: spacingAttributeConverter }) spacing: number | string = 0
  @property({ attribute: 'group-class' }) groupClass = ''
  @property({ attribute: false }) classes: { group?: string } = {}

  override connectedCallback(): void {
    super.connectedCallback()
    if (!this.hasAttribute('role')) this.setAttribute('role', 'group')
  }

  protected override updated(): void {
    const connected = this.spacing === 0
    this.applySemanticClass(
      resolvePartClass(
        buttonGroupClassName({ orientation: this.orientation, connected }),
        this.userClass,
        this.groupClass,
      ),
    )
    syncHostAttribute(this, 'data-slot', 'button-group')
    syncHostAttribute(this, 'data-orientation', this.orientation)
    syncHostAttribute(this, 'data-connected', connected ? 'true' : null)
    if (!this.isShadow) {
      this.writeHostStyleProperty(
        'gap',
        typeof this.spacing === 'number' ? `${this.spacing}px` : this.spacing,
      )
    } else {
      // 与 light 模式 host 上的 inline-flex / w-fit 对齐，避免宿主被 slotted 空白撑宽。
      this.writeHostStyleProperty('display', 'inline-flex')
      this.writeHostStyleProperty('width', 'fit-content')
      // 登记内部 group 最终 class，供用户覆盖样式过滤层使用。
      this.registerShadowClasses(
        resolvePartClass(
          buttonGroupClassName({ orientation: this.orientation, connected }),
          this.userClass,
          this.groupClass,
          this.classes.group,
        ),
      )
      this.syncShadowChildren()
    }
  }

  /**
   * shadow 模式下内部 group 的选择器无法穿透到子按钮自己的 shadow root，
   * 因此把组位置写到子按钮宿主，由其内部按钮转成对应圆角 class。
   */
  private syncShadowChildren(): void {
    const children = Array.from(this.children).filter((child) =>
      child.localName === 'ui-button' ||
      child.localName === 'primitive-button' ||
      child.getAttribute('data-slot') === 'button',
    )
    const connected = this.spacing === 0
    children.forEach((child, index) => {
      const position =
        children.length === 1 ? 'single' : index === 0 ? 'first' : index === children.length - 1 ? 'last' : 'middle'
      child.setAttribute('data-group-connected', String(connected))
      child.setAttribute('data-group-orientation', this.orientation)
      child.setAttribute('data-group-position', position)
      // data-* 不是 Lit 响应式属性，需要显式触发子按钮重渲染以更新圆角 class。
      ;(child as unknown as { requestUpdate?: () => void }).requestUpdate?.()
    })
  }

  private readonly handleSlotChange = (): void => {
    this.syncShadowChildren()
  }

  protected override renderShadow(): unknown {
    const connected = this.spacing === 0
    const gap = typeof this.spacing === 'number' ? `${this.spacing}px` : this.spacing
    return html`<div
      class=${resolvePartClass(
        buttonGroupClassName({ orientation: this.orientation, connected }),
        this.userClass,
        this.groupClass,
        this.classes.group,
      )}
      part="group"
      role="group"
      data-slot="button-group"
      data-orientation=${this.orientation}
      data-connected=${String(connected)}
      style="gap:${connected ? '0' : gap};${this.userStyle}"
    ><slot @slotchange=${this.handleSlotChange}></slot></div>`
  }
}

export type { ButtonGroupOptions }
