import { setRenderMode } from './core/mode'
import { configureUserShadowStyles } from './core/styles'

export interface DefineShadowOptions {
  /**
   * 可选的显式用户覆盖 CSS（消费方构建期编译产物，如 Vite 插件输出）。
   * 不传时覆盖层默认从 document 样式表运行时精确过滤（见 core/styles.ts）。
   */
  styles?: string
}

/**
 * Shadow DOM 入口：必须在 import 组件前调用，锁定渲染模式。
 * 样式分两层自动接入：static styles（包内预编译内置层）由 Lit 在
 * shadow 模式下自动 adopt；用户覆盖层见 core/styles.ts。
 */
export function defineShadowComponents(options: DefineShadowOptions = {}): void {
  if (options.styles) configureUserShadowStyles(options.styles)
  setRenderMode('shadow')
}

export { setRenderMode, getRenderMode, isShadowMode } from './core/mode'
export type { LitRenderMode } from './core/mode'
