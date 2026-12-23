import type {
  ButtonEffect,
  ButtonIconPlacement,
  ButtonSize,
} from '@fex-design/core/button/types'
import {
  buttonClassName,
  buttonIconClassName,
  buttonSpinnerClassName,
} from '@fex-design/components-styles/button'
import { cn } from '@fex-design/utils'
import { html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { Button as PrimitiveButton } from '@fex-design/lit/primitive/button'
import { LoadingIcon } from '@fex-design/lit/icons/loading'
import { syncHostAttribute } from '../../shared/light-dom'
import { resolvePartClass } from '../../shared/classes'

const iconSizeBySize: Record<ButtonSize, string> = {
  sm: 'var(--button-icon-size-sm,0.75rem)',
  md: 'var(--button-icon-size-md,var(--icon-size-md))',
  lg: 'var(--button-icon-size-lg,1.25rem)',
  'icon-sm': 'var(--button-icon-size-sm,0.75rem)',
  'icon-md': 'var(--button-icon-size-md,var(--icon-size-md))',
  'icon-lg': 'var(--button-icon-size-lg,1.25rem)',
}

function iconSizeVar(size: ButtonSize): string {
  return iconSizeBySize[size]
}

/**
 * UI Button（双模式）：Primitive Button 的快捷封装，追加 size / effect /
 * loading 与图标区域协议。
 *
 * - light：宿主即按钮，用户子节点保持原位；通过 order / class / hidden 做图标分区，
 *   不搬动节点，避免破坏外层 Lit 模板的 part marker。
 * - shadow：内部 `<button part="button">` 承载外观，named slot 投影图标，
 *   part 暴露结构，classes map / `*-class` 覆盖样式。
 */
@customElement('ui-button')
export class Button extends PrimitiveButton {
  @property() size: ButtonSize = 'md'
  @property() effect: ButtonEffect | undefined = undefined
  @property({ attribute: 'icon-placement' }) iconPlacement: ButtonIconPlacement = 'start'
  @property({ type: Boolean }) loading = false

  @property({ attribute: 'start-icon-class' }) startIconClass: string | undefined = undefined
  @property({ attribute: 'end-icon-class' }) endIconClass: string | undefined = undefined
  @property({ attribute: 'loading-icon-class' }) loadingIconClass: string | undefined = undefined

  /** shadow 模式内部结构 class 覆盖。 */
  @property({ attribute: false }) classes = {
    button: undefined as string | undefined,
    startIcon: undefined as string | undefined,
    endIcon: undefined as string | undefined,
    loadingIndicator: undefined as string | undefined,
  }

  /** renderShadow 模板绑定已管理的 host 属性，不参与用户属性镜像。 */
  protected override managedShadowAttributes = new Set([
    'data-slot',
    'data-variant',
    'data-color',
    'aria-disabled',
    'data-size',
    'data-effect',
    'data-loading',
  ])

  private readonly appliedLightClasses = new WeakMap<Element, string>()
  private lightSpinner: LoadingIcon | null = null

  protected override appearanceClassName(): string {
    return buttonClassName({
      variant: this.variant,
      color: this.color,
      size: this.size,
      effect: this.effect,
    })
  }

  protected override syncAppearanceAttributes(): void {
    syncHostAttribute(this, 'data-size', this.size)
    syncHostAttribute(this, 'data-effect', this.effect)
    syncHostAttribute(this, 'data-loading', this.loading ? 'true' : null)
    if (this.isShadow) {
      // 投影到 shadow 的图标仍位于 light DOM，需要在宿主上暴露尺寸变量供其读取。
      this.writeHostStyleProperty('--button-icon-size', iconSizeVar(this.size))
    }
  }

  protected override isInteractionDisabled(): boolean {
    return this.disabled || this.loading
  }

  protected override updated(): void {
    if (this.isShadow) {
      // super.updated() 已登记内部按钮 class；这里补登记图标区与 spinner。
      const startClass = resolvePartClass(
        buttonIconClassName(),
        this.startIconClass,
        this.classes.startIcon,
        this.loadingIconClass,
        this.classes.loadingIndicator,
      )
      const endClass = resolvePartClass(
        buttonIconClassName(),
        this.endIconClass,
        this.classes.endIcon,
        this.loadingIconClass,
        this.classes.loadingIndicator,
      )
      const spinnerClass = resolvePartClass(
        'inline-flex shrink-0',
        buttonSpinnerClassName,
        this.loadingIconClass,
        this.classes.loadingIndicator,
      )
      this.registerShadowClasses(cn(startClass, endClass, spinnerClass))
    } else {
      this.syncLightChildren()
    }
    super.updated()
  }

  /**
   * Light DOM 分区：只给已有节点加 class / order / hidden，不移动任何用户节点。
   * Lit 渲染的 ChildPart marker 必须留在原父节点，否则下一次更新会抛
   * "ChildPart has no parentNode"。
   */
  private syncLightChildren(): void {
    const children = Array.from(this.children).filter((child) => child !== this.lightSpinner)
    const startIcons = children.filter((child) => child.getAttribute('slot') === 'start')
    const endIcons = children.filter((child) => child.getAttribute('slot') === 'end')
    const indicators = children.filter(
      (child) => child.getAttribute('slot') === 'loading-indicator',
    )
    const firstContent = children.find((child) => !child.hasAttribute('slot')) ?? null

    const startClass = cn(buttonIconClassName(), this.startIconClass, this.classes.startIcon)
    const endClass = cn(buttonIconClassName(), this.endIconClass, this.classes.endIcon)
    for (const icon of startIcons) this.applyLightIconClass(icon, startClass)
    for (const icon of endIcons) this.applyLightIconClass(icon, endClass)
    for (const indicator of indicators) {
      this.applyLightIconClass(indicator, this.loadingIconClass ?? '')
      indicator.toggleAttribute('hidden', !this.loading)
      indicator.style.setProperty('order', this.iconPlacement === 'start' ? '-1' : '1')
    }

    for (const icon of startIcons) {
      icon.toggleAttribute('hidden', this.loading)
      icon.style.setProperty('order', '-1')
    }
    for (const icon of endIcons) {
      icon.toggleAttribute('hidden', this.loading)
      icon.style.setProperty('order', '1')
    }

    if (!this.loading || indicators.length > 0) {
      this.lightSpinner?.remove()
      return
    }

    const spinner = this.ensureLightSpinner()
    spinner.style.setProperty('order', this.iconPlacement === 'start' ? '-1' : '1')
    if (spinner.parentNode !== this) this.insertBefore(spinner, firstContent)
  }

  /** 替换上一次由组件写入的 class，保留用户 / 外层 Lit 写入的其他 class。 */
  private applyLightIconClass(element: Element, extra: string): void {
    const previous = this.appliedLightClasses.get(element) ?? ''
    const previousTokens = new Set(previous.split(/\s+/).filter(Boolean))
    const kept = (element.getAttribute('class') ?? '')
      .split(/\s+/)
      .filter((token) => token && !previousTokens.has(token))
    element.setAttribute('class', cn(...kept, extra))
    this.appliedLightClasses.set(element, extra)
  }

  private ensureLightSpinner(): LoadingIcon {
    if (!this.lightSpinner) this.lightSpinner = new LoadingIcon()
    this.lightSpinner.className = cn(
      'inline-flex shrink-0',
      buttonSpinnerClassName,
      this.loadingIconClass,
      this.classes.loadingIndicator,
    )
    return this.lightSpinner
  }

  /** shadow 模式：内部按钮 + named slot 投影，图标区用 part 暴露。 */
  protected override renderShadow(): unknown {
    const start = this.loading
      ? this.renderLoadingRegion('start')
      : this.renderIconRegion('start')
    const end = this.loading ? this.renderLoadingRegion('end') : this.renderIconRegion('end')
    return html`<button
      class=${this.partClassName()}
      style=${this.userStyle || nothing}
      part="button"
      type="button"
      data-slot=${this.dataSlot}
      data-variant=${this.variant}
      data-color=${this.color ?? nothing}
      data-size=${this.size}
      data-effect=${this.effect ?? nothing}
      data-loading=${this.loading ? 'true' : nothing}
      ?disabled=${this.isInteractionDisabled()}
      aria-disabled=${this.isInteractionDisabled() ? 'true' : nothing}
    >${this.iconPlacement === 'start' ? start : nothing}<slot></slot>${this.iconPlacement === 'end' ? end : nothing}</button>`
  }

  private hasSlotted(side: string): boolean {
    return Array.from(this.childNodes).some(
      (node) => node instanceof Element && node.getAttribute('slot') === side,
    )
  }

  private readonly handleRegionSlotChange = (): void => {
    this.requestUpdate()
  }

  private renderIconRegion(side: 'start' | 'end'): unknown {
    const extra = side === 'start' ? this.startIconClass : this.endIconClass
    const mapped = side === 'start' ? this.classes.startIcon : this.classes.endIcon
    return html`<span
      class=${resolvePartClass(buttonIconClassName(), extra, mapped)}
      part="${side}-icon"
      ?hidden=${!this.hasSlotted(side)}
    ><slot name=${side} @slotchange=${this.handleRegionSlotChange}></slot></span>`
  }

  private renderLoadingRegion(side: 'start' | 'end'): unknown {
    // 加载区域 class 与 light 模式对齐：自定义 loading-indicator 时只给区域
    // inline-flex 兜底（light 下自定义指示器也不带 spinner 类），内置 spinner
    // 时才附带 buttonSpinnerClassName。
    const hasCustomIndicator = this.hasSlotted('loading-indicator')
    return html`<span
      class=${resolvePartClass(
        'inline-flex shrink-0',
        hasCustomIndicator ? undefined : buttonSpinnerClassName,
        this.loadingIconClass,
        this.classes.loadingIndicator,
      )}
      part="${side}-icon"
    ><slot name="loading-indicator" @slotchange=${this.handleRegionSlotChange}>${this.renderSpinner()}</slot></span>`
  }

  private renderSpinner(): unknown {
    return html`<icon-loading
      class=${cn(
        'inline-flex shrink-0',
        buttonSpinnerClassName,
        this.loadingIconClass,
        this.classes.loadingIndicator,
      )}
    ></icon-loading>`
  }
}

export type { ButtonProps, ButtonClassMap } from '../primitive/button/button.types'
