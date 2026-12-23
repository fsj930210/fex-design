import { setRenderMode } from './core/mode'

/** Light DOM 入口：应用级锁定 light，随后 import 组件即可。 */
setRenderMode('light')

export { setRenderMode, getRenderMode, isShadowMode } from './core/mode'
export type { LitRenderMode } from './core/mode'
