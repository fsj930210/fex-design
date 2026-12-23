import { LitElement } from 'lit'

/**
 * 示例宿主基类：渲染到 light DOM，让示例内的 Tailwind 布局类
 * 与共享样式同样生效于全局 CSS。
 */
export abstract class ExampleElement extends LitElement {
  protected override createRenderRoot(): this {
    return this
  }
}
