import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { LightDomElement } from '../shared/light-dom'

/**
 * Loading 图标（`<icon-loading>`）。
 *
 * 输出与五框架 `LoadingIcon` 相同的 SVG。尺寸与旋转样式由使用方通过
 * `class` 提供给宿主元素（如 `buttonSpinnerClassName`），SVG 以 `size-full`
 * 填满宿主。
 */
@customElement('icon-loading')
export class LoadingIcon extends LightDomElement {
  override connectedCallback(): void {
    super.connectedCallback()
    // 内部 spinner 由 buttonSpinnerClassName 决定尺寸；只有作为 slot 投影时才需要兜底尺寸。
    if (this.hasAttribute('slot')) {
      this.writeHostStyleProperty('display', 'inline-flex')
      this.writeHostStyleProperty('flex', 'none')
      this.writeHostStyleProperty('width', 'var(--button-icon-size, 1em)')
      this.writeHostStyleProperty('height', 'var(--button-icon-size, 1em)')
    }
  }

  protected override render(): unknown {
    return html`<svg
      class="size-full"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>`
  }
}
