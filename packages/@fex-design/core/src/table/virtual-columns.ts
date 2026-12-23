/**
 * 列虚拟化的框架无关计算：给定每列宽度与当前横向滚动位置，算出应当渲染的列索引区间，
 * 以及左右占位宽度。占位把 <table> 的总宽撑回原样，保证横向滚动条长度、列宽对齐、
 * 表头吸顶与固定列都不受虚拟化影响。
 *
 * 各框架只负责把 virtualizer 测得的 scrollLeft / viewport 宽度喂进来，并按返回的窗口切片；
 * 窗口算法五框架共用这一份，避免各自的边界判断漂移。
 */

export interface VirtualColumnWindow {
  /** 起始列索引（含）。 */
  start: number
  /** 结束列索引（不含）。 */
  end: number
  /** 起始列之前被跳过的宽度，用于左侧占位单元格。 */
  leadingWidth: number
  /** 结束列之后被跳过的宽度，用于右侧占位单元格。 */
  trailingWidth: number
  /** 是否真的需要虚拟化（列数超过可视区才成立）。 */
  virtualized: boolean
}

export interface VirtualColumnWindowOptions {
  /** 与渲染顺序一致的列宽数组（含固定列；固定列见下方 pinned 说明）。 */
  widths: readonly number[]
  /** 当前横向滚动位置（px），必须来自真正滚动的那一层视口。 */
  scrollLeft: number
  /** 视口可见宽度（px）。 */
  viewportWidth: number
  /** 视口外额外渲染的列数，默认 3。 */
  overscan?: number
  /**
   * 固定列索引集合。固定列始终渲染、且不计入左右占位宽度——它们 sticky 在视口两端，
   * 虚拟化只作用于中间滚动区。渲染层负责把固定列排在窗口前后。
   */
  pinnedIndices?: ReadonlySet<number>
}

const prefixSums = (widths: readonly number[]): number[] => {
  const sums = new Array<number>(widths.length + 1)
  sums[0] = 0
  for (let i = 0; i < widths.length; i += 1) {
    sums[i + 1] = (sums[i] ?? 0) + (widths[i] ?? 0)
  }
  return sums
}

/**
 * 计算列虚拟化窗口。
 *
 * 定位方法：二分找到 scrollLeft 与 scrollLeft + viewportWidth 各自落在哪一列，
 * 再向两侧各扩 overscan 列作为缓冲。宽度累计走前缀和，避免逐列累加的浮点漂移。
 */
export function getVirtualColumnWindow({
  widths,
  scrollLeft,
  viewportWidth,
  overscan = 3,
  pinnedIndices,
}: VirtualColumnWindowOptions): VirtualColumnWindow {
  const count = widths.length
  const prefix = prefixSums(widths)
  const totalWidth = prefix[count] ?? 0
  const full: VirtualColumnWindow = {
    start: 0,
    end: count,
    leadingWidth: 0,
    trailingWidth: 0,
    virtualized: false,
  }
  if (count === 0 || viewportWidth <= 0 || totalWidth <= viewportWidth) return full

  const findIndexAt = (offset: number): number => {
    let lo = 0
    let hi = count
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if ((prefix[mid + 1] ?? 0) <= offset) lo = mid + 1
      else hi = mid
    }
    return Math.min(lo, count - 1)
  }

  const firstVisible = findIndexAt(Math.max(0, scrollLeft))
  const lastVisible = findIndexAt(Math.min(totalWidth, scrollLeft + viewportWidth))
  const start = Math.max(0, firstVisible - overscan)
  const end = Math.min(count, lastVisible + overscan + 1)

  // 固定列始终在渲染集合里；把它们的索引并入窗口后，渲染层按索引排序即可。
  const indices: number[] = []
  for (let i = start; i < end; i += 1) indices.push(i)
  if (pinnedIndices) {
    for (const index of pinnedIndices) {
      if (index >= 0 && index < count && !indices.includes(index)) indices.push(index)
    }
    indices.sort((a, b) => a - b)
  }

  const renderStart = indices[0] ?? start
  const renderEnd = (indices[indices.length - 1] ?? end - 1) + 1
  const leadingWidth = (prefix[renderStart] ?? 0)
  const trailingWidth = totalWidth - (prefix[renderEnd] ?? 0)

  // 只渲染可视列时能省下单元格才算真的虚拟化；否则退回全量，省掉占位复杂度。
  if (renderStart === 0 && renderEnd === count) return full
  return {
    start: renderStart,
    end: renderEnd,
    leadingWidth,
    trailingWidth,
    virtualized: true,
  }
}
