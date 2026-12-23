/**
 * 密度预设。表格的外观值在不同的框架适配层里是不同的 CSS 变量名，所以这里只给**数值**：
 * 行高与单元格内边距，由各渲染器自己映射成容器上的变量。`md` 与改造前的硬编码值一致，
 * 因此默认档不会带来任何视觉变化。
 */
export type TableDensity = 'sm' | 'md' | 'lg'

export interface TableDensityTokens {
  /** 表头与单元格的行高（列宽不受影响）。 */
  rowHeight: string
  /** 单元格左右内边距。 */
  cellPaddingX: string
  /** 单元格上下内边距。 */
  cellPaddingY: string
}

export const tableDensityTokens: Record<TableDensity, TableDensityTokens> = {
  sm: { rowHeight: '2rem', cellPaddingX: '0.5rem', cellPaddingY: '0.25rem' },
  md: { rowHeight: '2.5rem', cellPaddingX: '0.75rem', cellPaddingY: '0.5rem' },
  lg: { rowHeight: '3rem', cellPaddingX: '1rem', cellPaddingY: '0.75rem' },
}

/** 取某一档的 token；未传或未知值返回 `undefined`，调用方保持现有样式不动。 */
export function getTableDensityTokens(
  density: TableDensity | undefined,
): TableDensityTokens | undefined {
  return density === undefined ? undefined : tableDensityTokens[density]
}

/**
 * 把密度换算成 `[变量名, 值]` 对，供渲染器写到容器上。
 * 只做名字映射，不关心变量最终落在哪个属性上。
 */
export function getTableDensityVariables(
  density: TableDensity | undefined,
  names: { rowHeight: string; cellPaddingX: string; cellPaddingY: string },
): Array<readonly [string, string]> {
  const tokens = getTableDensityTokens(density)
  if (!tokens) return []
  return [
    [names.rowHeight, tokens.rowHeight],
    [names.cellPaddingX, tokens.cellPaddingX],
    [names.cellPaddingY, tokens.cellPaddingY],
  ]
}
