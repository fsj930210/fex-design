import type { SortableCancelReason } from './types'

export interface SortablePointerInput {
  button: number
  clientX: number
  clientY: number
  /** 被按下的元素，Handle 激活判定需要它。 */
  currentTarget: HTMLElement
  /** 实际触发事件的节点（可能是 handle 或内部子节点）。 */
  target?: EventTarget | null | undefined
  pointerId?: number | undefined
  nativeEvent?: Event | undefined
  preventDefault?: (() => void) | undefined
}

export interface SortablePointerMoveInput {
  clientX: number
  clientY: number
  nativeEvent?: Event | undefined
  preventDefault?: (() => void) | undefined
}

/** controller 中与指针会话相关的最小能力，避免 session 依赖完整 controller。 */
export interface SortablePointerSessionTarget {
  updatePointer(input: SortablePointerMoveInput): void
  endPointerDrag(nativeEvent?: Event): boolean
  cancelPointerDrag(reason?: SortableCancelReason): boolean
}

/** 并发拖拽会话数；拖拽期间禁用文本选择，最后一个会话结束时恢复原值。 */
let selectionLockCount = 0
let previousUserSelect: string | null = null

function lockTextSelection() {
  if (selectionLockCount === 0) {
    previousUserSelect = document.body.style.userSelect
    document.body.style.userSelect = 'none'
  }
  selectionLockCount += 1
}

function unlockTextSelection() {
  selectionLockCount -= 1
  if (selectionLockCount === 0) {
    document.body.style.userSelect = previousUserSelect ?? ''
    previousUserSelect = null
  }
}

/**
 * 统一的指针会话：window 上监听 move/up/cancel，并处理 Escape 取消。
 * 五个框架的 adapter 都只调用它，避免各自维护一套监听与清理逻辑。
 */
export function startPointerSession(target: SortablePointerSessionTarget) {
  let active = true
  lockTextSelection()

  function destroy() {
    if (!active) return
    active = false
    unlockTextSelection()
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerCancel)
    window.removeEventListener('keydown', onKeyDown)
  }

  function onPointerMove(event: PointerEvent) {
    target.updatePointer({
      clientX: event.clientX,
      clientY: event.clientY,
      nativeEvent: event,
      preventDefault: () => event.preventDefault(),
    })
  }

  function onPointerUp(event: PointerEvent) {
    destroy()
    target.endPointerDrag(event)
  }

  function onPointerCancel() {
    destroy()
    target.cancelPointerDrag('pointercancel')
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    destroy()
    target.cancelPointerDrag('escape')
  }

  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerCancel)
  window.addEventListener('keydown', onKeyDown)

  return destroy
}
