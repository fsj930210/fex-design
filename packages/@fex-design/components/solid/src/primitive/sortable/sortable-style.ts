import type { JSX } from 'solid-js'

/** 用户 style 与 core 计算样式合并；core 的定位/占位样式优先。 */
export function mergeSortableStyle(
  userStyle: JSX.CSSProperties | string | undefined,
  coreStyle: JSX.CSSProperties,
): JSX.CSSProperties | string {
  if (userStyle === undefined) return coreStyle
  if (typeof userStyle === 'string') return `${userStyle};${styleToString(coreStyle)}`

  return { ...userStyle, ...coreStyle }
}

export function styleToString(style: JSX.CSSProperties | string) {
  if (typeof style === 'string') return style

  return Object.entries(style)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${key}:${value}`)
    .join(';')
}
