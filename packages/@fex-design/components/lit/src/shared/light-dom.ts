import { LitElement } from 'lit'
import { isShadowMode } from '../core/mode'
import { installUserShadowStyles, registerShadowClasses } from '../core/styles'

/**
 * Lit 组件基类：同一组件在应用级 mode 下选择渲染根。
 *
 * - light：renderRoot = host，host 自身即语义元素，用户 class / style / 子节点保持原生语义；
 * - shadow：renderRoot = ShadowRoot，内部语义元素由子类 renderShadow() 提供，
 *   用户 class / style 留在 host，CSS 变量穿透 shadow，结构样式用 classes map 或 ::part 覆盖。
 */
export class LightDomElement extends LitElement {
  static override get observedAttributes(): Array<string> {
    return [...super.observedAttributes, 'class', 'style']
  }

  /** 当前是否 shadow 模式（应用级锁定，preview 每个 iframe 独立）。 */
  protected get isShadow(): boolean {
    return isShadowMode()
  }

  /** 用户 class：连接前捕获初始值，连接后外部修改 class 会同步更新并触发重渲染。 */
  protected userClass = ''
  /** 用户 inline style：shadow 模式下需要转发到内部语义元素。 */
  protected userStyle = ''

  /**
   * shadow 模式下由组件管理的 host 属性；mirrorUserAttributes 跳过它们，
   * 由 renderShadow 的模板绑定负责写到内部语义元素。
   */
  protected managedShadowAttributes: ReadonlySet<string> = new Set()

  private appliedClassValue: string | null = null
  private appliedStyleValue: string | null = null
  private writingStyle = false
  private connectedOnce = false

  override connectedCallback(): void {
    const current = this.getAttribute('class')
    // 元素被移动后重连时，attribute 仍是组件上一次写入的合并结果，此时保留 userClass。
    if (current !== this.appliedClassValue) this.userClass = current ?? ''
    const style = this.getAttribute('style') ?? ''
    if (style !== this.appliedStyleValue) this.userStyle = style
    this.connectedOnce = true
    super.connectedCallback()
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    if (name === 'class') {
      if (!this.connectedOnce) {
        // 自定义元素升级阶段的初始 class，交给 connectedCallback 统一捕获。
        this.userClass = value ?? ''
      } else if (value !== this.appliedClassValue) {
        // 外部修改：记录用户 class 并重渲染，由 updated() 重新合并输出。
        this.userClass = value ?? ''
        this.requestUpdate()
      }
      // value 与组件上次写入一致时是组件自身写入，忽略以避免循环。
    } else if (name === 'style' && !this.writingStyle) {
      if (!this.connectedOnce) this.userStyle = value ?? ''
      else if (value !== this.appliedStyleValue) {
        this.userStyle = value ?? ''
        this.requestUpdate()
      }
    }
    super.attributeChangedCallback(name, old, value)
  }

  /** light 模式写宿主 class 的唯一入口；记录写入值以区分组件写入与外部修改。 */
  protected writeHostClass(value: string): void {
    if (this.isShadow) {
      // shadow 模式下布局类已转发到内部语义元素，宿主只保留：
      // 1. `[--` 开头的 CSS 变量声明（避免 padding / font 叠加两次，同时让 slot 内容继承变量）；
      // 2. group 标记（`group` / `group/*`）与 group 状态类（`group-*`）：它们自身不产生样式，
      //    只作为 document 级后代规则的祖先条件——被 slot 的 light DOM 内容（图标等）
      //    依赖 document 规则命中 host 的祖先链（如 expand-icon 的收起/展开）。
      const kept = value
        .split(/\s+/)
        .filter(
          (token) =>
            token.startsWith('[--') ||
            token === 'group' ||
            token.startsWith('group/') ||
            token.startsWith('group-'),
        )
        .join(' ')
      this.appliedClassValue = kept || null
      if (kept) this.setAttribute('class', kept)
      else if (this.hasAttribute('class')) this.removeAttribute('class')
      return
    }
    this.appliedClassValue = value
    this.className = value
  }

  /** light 模式把合并后的语义 class 写到 host；shadow 模式由 renderShadow 的 class 绑定承担。 */
  protected applySemanticClass(value: string): void {
    this.writeHostClass(value)
  }

  /**
   * shadow 模式下组件自身需要在 host 上设置 CSS 变量（例如图标尺寸）。
   * 通过标记区分组件写入与外部 style 修改，避免把组件写入误当作用户样式。
   */
  protected writeHostStyleProperty(name: string, value: string): void {
    this.writingStyle = true
    this.style.setProperty(name, value)
    this.appliedStyleValue = this.getAttribute('style')
    this.writingStyle = false
  }

  protected override createRenderRoot(): this | ShadowRoot {
    if (!this.isShadow) return this
    // Lit 在 super 里 adopt static styles（包内预编译内置层）；
    // light 模式直接返回宿主，static styles 不会 adopt，样式走全局 CSS。
    const root = super.createRenderRoot() as ShadowRoot
    // 第二层：用户覆盖样式（document 精确过滤 + 可选显式传入），顺序在内置层之后。
    installUserShadowStyles(root)
    return root
  }

  /** shadow 模式下把内部语义元素最终 class 登记为覆盖层过滤依据；light 模式忽略。 */
  protected registerShadowClasses(value: string | null | undefined): void {
    if (!this.isShadow) return
    registerShadowClasses(value)
  }

  /**
   * shadow 模式下把 host 上的 aria-* / data-* 用户语义属性镜像到内部语义元素。
   * light 模式 host 自身即语义元素，属性天然生效；shadow 模式下变体
   * class（`aria-pressed:*`、`data-[effect=*]:*`）依赖这些属性出现在内部元素上。
   * 组件自管理的属性（data-slot / data-variant 等）不在镜像范围，由模板绑定承担。
   */
  protected mirrorUserAttributes(): void {
    if (!this.isShadow) return
    const inner = this.renderRoot.firstElementChild
    if (!(inner instanceof Element)) return
    for (const attr of Array.from(this.attributes)) {
      const name = attr.name
      if (!name.startsWith('aria-') && !name.startsWith('data-')) continue
      if (this.managedShadowAttributes.has(name)) continue
      if (inner.getAttribute(name) !== attr.value) inner.setAttribute(name, attr.value)
    }
    for (const attr of Array.from(inner.attributes)) {
      const name = attr.name
      if (!name.startsWith('aria-') && !name.startsWith('data-')) continue
      if (this.managedShadowAttributes.has(name)) continue
      if (!this.hasAttribute(name)) inner.removeAttribute(name)
    }
  }

  protected override render(): unknown {
    return this.isShadow ? this.renderShadow() : undefined
  }

  /** 子类覆写：shadow 模式下的内部语义元素模板。 */
  protected renderShadow(): unknown {
    return undefined
  }
}

/** 同步一个宿主属性：null / undefined / false 移除，true 写空属性，其余字符串化。 */
export function syncHostAttribute(
  element: HTMLElement,
  name: string,
  value: string | number | boolean | null | undefined,
): void {
  if (value === null || value === undefined || value === false) {
    element.removeAttribute(name)
    return
  }
  element.setAttribute(name, value === true ? '' : String(value))
}

/** spacing 属性转换：纯数字字符串转为 number，其余原样保留（如 '0.5rem'）。 */
export function spacingAttributeConverter(value: string | null): number | string {
  if (value === null) return 0
  const parsed = Number(value)
  return value.trim() !== '' && !Number.isNaN(parsed) ? parsed : value
}
