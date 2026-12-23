/// <reference types="vue/jsx" />
import type { CalendarCellRenderContext } from '@fex-design/core/calendar'

/** 每月 15 日渲染一个圆点标记：用 JSX 表达单元格内容。 */
export function createCustomCell() {
  return ({ cell }: CalendarCellRenderContext) =>
    cell.panel === 'date' && cell.date.day === 15
      ? (
          <span class="pointer-events-none absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary" />
        )
      : null
}
