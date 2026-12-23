export type LitRenderMode = 'light' | 'shadow'

let selectedMode: LitRenderMode | undefined

/**
 * 应用级渲染模式锁。Light 与 Shadow 在同一 document 中共用同名自定义元素，
 * 因此一个应用只能选择一种模式；preview 的每个 iframe 是独立 document，
 * 可以各自选择不同模式。
 */
export function setRenderMode(mode: LitRenderMode): void {
  if (selectedMode && selectedMode !== mode) {
    throw new Error(`[lit adapter] render mode already locked to ${selectedMode}`)
  }
  selectedMode = mode
}

export function getRenderMode(): LitRenderMode {
  // 未显式设置时回退到 light，保证单独 import 组件仍能工作。
  return selectedMode ?? 'light'
}

export function isShadowMode(): boolean {
  return getRenderMode() === 'shadow'
}
