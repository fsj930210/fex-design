import { isSameSortableItems, restoreSortableItems } from './containers'
import type { ResolvedDropTarget } from './drop-target'
import type {
  SortableControllerOptions,
  SortableControllerSnapshot,
  SortableDragLocation,
  SortableItems,
} from './types'

export interface DropCommitInput<TItems extends SortableItems> {
  options: SortableControllerOptions<TItems>
  snapshot: SortableControllerSnapshot
  /** 被接受的落点；为空表示没有有效放置。 */
  accepted: ResolvedDropTarget | null
  /** 已提交顺序。 */
  sourceItems: Record<string, SortableId[]>
  /** 当前预览顺序。 */
  previewItems: Record<string, SortableId[]>
  /** 被拖项在已提交顺序中的位置。 */
  activeLocation: SortableDragLocation | null
}

export interface DropCommit<TItems extends SortableItems> {
  /** 落点位置；没有有效放置时为 null。 */
  overLocation: SortableDragLocation | null
  /** 实际放置了（落点有效且约束通过）。 */
  dropped: boolean
  /** 顺序真的变了。 */
  changed: boolean
  /** 提交给调用方的数据。 */
  committedItems: TItems
}

type SortableId = string

/**
 * 落点位置。
 *
 * 同容器是 over 项在已提交顺序里的下标；跨容器是目标容器里的插入下标。
 */
export function toOverLocation(accepted: ResolvedDropTarget | null): SortableDragLocation | null {
  if (!accepted || accepted.overId === null) return null
  return {
    id: accepted.overId,
    containerId: accepted.overContainerId,
    index: accepted.overIndex,
  }
}

/**
 * 判定松手时是否真的放置，并算出提交的数据。
 *
 * 拖拽期间 canDrop 每帧都会被问一次，这里是最后一次确认：拖拽中允许的位置，
 * 松手时可能因为数据已变而不再合法。
 */
export function commitDrop<TItems extends SortableItems>(
  input: DropCommitInput<TItems>,
): DropCommit<TItems> {
  const { options, snapshot, accepted, sourceItems, previewItems, activeLocation } = input

  const overLocation = toOverLocation(accepted)

  const committedItems = restoreSortableItems(options.items, previewItems)
  const dropAccepted = overLocation
    ? (options.canDrop?.({ snapshot, items: committedItems }) ?? true)
    : false

  return {
    overLocation,
    dropped: Boolean(overLocation) && dropAccepted,
    changed: Boolean(overLocation) && dropAccepted && !isSameSortableItems(sourceItems, previewItems),
    committedItems,
  }
}
