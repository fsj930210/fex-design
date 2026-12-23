import { cn } from '@fex-design/utils'

export type ClassMap = Record<string, string | undefined>

/**
 * shadow 模式内部元素 class 解析：base（共享 CVA）→ 专用属性 → classes map。
 * cn 的 tailwind-merge 负责冲突合并，不直接字符串拼接。
 */
export function resolvePartClass(
  base: string,
  ...overrides: Array<string | undefined>
): string {
  return cn(base, ...overrides)
}
