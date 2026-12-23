import type { SortableActivation, SortableId } from './types'

export const SORTABLE_HANDLE_ATTRIBUTE = 'data-sortable-handle'

export const SORTABLE_HANDLE_SELECTOR = `[${SORTABLE_HANDLE_ATTRIBUTE}]`

/**
 * 该 item 是否被禁用。
 *
 * `disabled` 可以是全局开关，也可以是单个 item 的名单。
 */
export function isSortableDisabled(
  disabled: boolean | SortableId[] | undefined,
  id: SortableId,
) {
  return disabled === true || (Array.isArray(disabled) && disabled.includes(id))
}

/**
 * 该次 pointerdown 是否允许开始拖拽。
 *
 * `activation` 决定从哪儿起手：默认整块 item 都能拖；限定成 `['handle']` 时
 * 只有把手内的按下才算。
 */
export function isSortableActivationAllowed(
  activation: SortableActivation[] | undefined,
  target: EventTarget | null | undefined,
  handles: Iterable<HTMLElement>,
) {
  const activations = activation ?? ['item']
  if (activations.length === 0 || activations.includes('item')) return true
  return isHandleTarget(target, handles)
}

/**
 * 判断 pointerdown 是否发生在该 item 的 handle 内。
 *
 * 以注册表为准（支持 handle 被 portal 到 item 之外、一个 item 多个 handle）；
 * 命中不到时退回 `data-sortable-handle` 选择器，覆盖用户手写标记、未走
 * `getHandleProps` 注册的场景。此时 target 一定来自该 item 子树，
 * 不会误判成其它 item 的 handle。
 */
export function isHandleTarget(
  target: EventTarget | null | undefined,
  handles: Iterable<HTMLElement>,
) {
  if (!(target instanceof Element)) {
    return false
  }

  for (const handle of handles) {
    if (handle.contains(target)) {
      return true
    }
  }

  return Boolean(target.closest(SORTABLE_HANDLE_SELECTOR))
}
