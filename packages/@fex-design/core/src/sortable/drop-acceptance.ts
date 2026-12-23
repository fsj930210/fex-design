import { isSameSortableItems, restoreSortableItems } from './containers'
import type { ResolvedDropTarget } from './drop-target'
import type {
  SortableControllerOptions,
  SortableControllerSnapshot,
  SortableItems,
} from './types'

export interface DropAcceptanceInput<TItems extends SortableItems> {
  options: SortableControllerOptions<TItems>
  snapshot: SortableControllerSnapshot
  /** 本帧解析出的候选落点。 */
  resolved: ResolvedDropTarget
  /** 已提交顺序。 */
  sourceItems: Record<string, SortableId[]>
  /** 当前预览顺序。 */
  previewItems: Record<string, SortableId[]>
}

export interface DropAcceptance {
  /**
   * 被接受的落点；被拒时为 null。
   *
   * 被拒时必须置空，不能保留上一帧的值：落点被拒说明「现在这个位置不能放」，
   * 留着旧落点会让预览停在一个早已失效的结果上（看起来像是跟别的列换了）。
   */
  accepted: ResolvedDropTarget | null
  /** 落点被接受后的预览顺序；被拒时回到已提交顺序。 */
  items: Record<string, SortableId[]>
  /** 预览顺序相对当前是否真的变了。 */
  changed: boolean
}

type SortableId = string

/**
 * 判定候选落点能否被接受。
 *
 * 顺序与 over 必须始终描述同一个状态，所以这里一次性给出「接受的落点」和
 * 「对应的预览顺序」：接受用候选值，拒绝用已提交顺序，不会出现顺序变了但
 * over 没变（或反过来）的中间态。
 */
export function acceptDropTarget<TItems extends SortableItems>(
  input: DropAcceptanceInput<TItems>,
): DropAcceptance {
  const { options, snapshot, resolved, sourceItems, previewItems } = input

  // canDrop 看到的是候选落点：顺序与 over 来自同一次解析。
  const restoredItems = restoreSortableItems(options.items, resolved.items)
  const allowed =
    options.canDrop?.({
      snapshot: {
        ...snapshot,
        overId: resolved.overId,
        overContainerId: resolved.overContainerId,
        items: resolved.items,
      },
      items: restoredItems,
    }) ?? true

  const items = allowed ? resolved.items : sourceItems
  return {
    accepted: allowed ? resolved : null,
    items,
    changed: !isSameSortableItems(previewItems, items),
  }
}
