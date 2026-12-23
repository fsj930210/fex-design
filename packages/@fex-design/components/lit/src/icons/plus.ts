import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { LightDomElement } from '../shared/light-dom'

/**
 * Plus 图标（`<icon-plus>`）。
 *
 * 输出与五框架 `PlusIcon` 相同的 SVG。SVG 不带尺寸 class，在 Button 内使用时
 * 由按钮的 `[&_svg]` 规则自动匹配到 `--button-icon-size`。
 */
@customElement('icon-plus')
export class PlusIcon extends LightDomElement {
  override connectedCallback(): void {
    super.connectedCallback()
    // 在 shadow 模式下图标是 slot 内容，按钮内部的 svg 选择器无法穿透，
    // 因此由宿主自身读取继承的 --button-icon-size 决定尺寸。
    this.writeHostStyleProperty('display', 'inline-flex')
    this.writeHostStyleProperty('flex', 'none')
    this.writeHostStyleProperty('width', 'var(--button-icon-size, 1rem)')
    this.writeHostStyleProperty('height', 'var(--button-icon-size, 1rem)')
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
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>`
  }
}
