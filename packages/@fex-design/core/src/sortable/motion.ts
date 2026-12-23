import type { RectLike, SortableId, SortableMotionOptions, SortableMotionStyle } from './types'

export interface SortableMotionTarget {
  getRect: () => RectLike | null
  /** 可选元素引用：用于去重与清理已脱离文档的旧目标（节点重建时旧 ref 不一定会被清理）。 */
  element?: Element
}

export class SortableMotionRegistry {
  private targets = new Map<SortableId, Set<SortableMotionTarget>>()
  private firstRects = new Map<SortableId, RectLike>()
  private styles = new Map<SortableId, SortableMotionStyle>()

  register(id: SortableId, target: SortableMotionTarget) {
    const targets = this.targets.get(id) ?? new Set<SortableMotionTarget>()
    // 同一元素重复注册（框架每次渲染都传新的内联 ref）直接忽略，避免 Set 无限增长。
    // 注意不能在这里清理脱离文档的目标：Solid 等框架会先创建脱离文档的节点并触发 ref，
    // 随后才插入文档，提前清理会把刚注册的有效目标删掉。
    if (
      target.element &&
      Array.from(targets).some((existing) => existing.element === target.element)
    ) {
      return () => {}
    }
    targets.add(target)
    this.targets.set(id, targets)

    return () => {
      targets.delete(target)
      if (targets.size === 0) {
        this.targets.delete(id)
      }
    }
  }

  measureFirst() {
    this.prune()
    this.firstRects.clear()
    for (const [id, targets] of this.targets) {
      const rect = pickRect(targets)
      if (rect) {
        this.firstRects.set(id, rect)
      }
    }
  }

  measureLast(options: SortableMotionOptions = {}, notify?: () => void) {
    this.prune()
    const duration = options.duration ?? 250
    const easing = options.easing ?? 'ease'
    const nextStyles = new Map<SortableId, SortableMotionStyle>()
    const movingIds: SortableId[] = []

    for (const [id, targets] of this.targets) {
      const first = this.firstRects.get(id)
      const last = pickRect(targets)
      if (!first || !last) {
        continue
      }

      const dx = first.left - last.left
      const dy = first.top - last.top
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
        continue
      }

      nextStyles.set(id, {
        transform: `translate3d(${dx}px, ${dy}px, 0)`,
        transition: 'none',
      })
      movingIds.push(id)
    }

    this.styles = nextStyles
    notify?.()

    if (movingIds.length === 0) {
      return
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        for (const id of movingIds) {
          this.styles.set(id, {
            transform: 'translate3d(0, 0, 0)',
            transition: `transform ${duration}ms ${easing}`,
          })
        }
        notify?.()
      })
    })
  }

  getStyle(id: SortableId): SortableMotionStyle {
    return this.styles.get(id) ?? {}
  }

  clear() {
    this.firstRects.clear()
    this.styles.clear()
  }

  /** 移除已脱离文档的旧目标（节点重建的框架旧 ref 不一定会执行 cleanup）。 */
  private prune() {
    const stale: Array<[SortableId, SortableMotionTarget]> = []
    for (const [id, targets] of this.targets) {
      for (const target of targets) {
        if (target.element && !target.element.isConnected) stale.push([id, target])
      }
    }
    for (const [id, target] of stale) {
      const targets = this.targets.get(id)
      targets?.delete(target)
      if (targets && targets.size === 0) this.targets.delete(id)
    }
  }
}

/**
 * 取该 id 当前仍挂在文档里的最后一个有效目标矩形。
 * 取最后一个是因为节点重建的框架会先登记旧节点、再把新节点追加到末尾；
 * 仍存活的旧节点（未被清理的重复注册）与新节点位置一致，取末尾始终对应最新 DOM。
 */
function pickRect(targets: Set<SortableMotionTarget>): RectLike | null {
  let picked: RectLike | null = null
  for (const target of targets) {
    if (target.element && !target.element.isConnected) continue
    const rect = target.getRect()
    if (!rect || (rect.width <= 0 && rect.height <= 0)) continue
    picked = rect
  }
  return picked
}
