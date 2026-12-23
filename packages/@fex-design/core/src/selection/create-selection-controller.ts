import { createStore } from '../store/create-store'
import type { SelectionController, SelectionOptions, SelectionValue } from './types'
import {
  createSelectionSnapshot,
  diffSelectionValues,
  normalizeSelectionValues,
  valuesEqual,
} from './utils'

function toDisabledSet(values: readonly SelectionValue[] | undefined) {
  return new Set(values ?? [])
}

export function createSelectionController(options: SelectionOptions = {}): SelectionController {
  const getMultiple = () => options.multiple === true
  const getDisabledValues = () => toDisabledSet(options.disabledValues)
  const isControlled = () => options.value !== undefined

  const store = createStore(
    createSelectionSnapshot(
      normalizeSelectionValues(options.value ?? options.defaultValue, getMultiple()),
      getMultiple(),
    ),
  )
  let controlledSnapshot = store.getSnapshot()

  // 受控值由外部直接改写 props，不经过 commit，store 内部快照会滞后。
  // 懒检测到外部变化后，需要在微任务里对齐 store 快照并补发通知，
  // 否则纯靠订阅（而非响应式 getter）派生状态的消费者（如 bulk 全选态）会停留旧值。
  // 推迟到微任务是为了避免在各框架渲染阶段同步触发订阅者。
  let pendingControlledNotify = false
  function flushControlledNotify() {
    pendingControlledNotify = false
    // 期间若发生 commit，store 快照已是最新，跳过以免覆盖。
    if (!Object.is(store.getSnapshot(), controlledSnapshot)) {
      store.setSnapshot(controlledSnapshot)
    }
  }

  const getCurrentSnapshot = () => {
    if (isControlled()) {
      const nextSnapshot = createSelectionSnapshot(
        normalizeSelectionValues(options.value, getMultiple()),
        getMultiple(),
      )
      if (
        controlledSnapshot.multiple === nextSnapshot.multiple &&
        valuesEqual(controlledSnapshot.values, nextSnapshot.values)
      ) {
        return controlledSnapshot
      }
      controlledSnapshot = nextSnapshot
      if (!pendingControlledNotify) {
        pendingControlledNotify = true
        queueMicrotask(flushControlledNotify)
      }
      return controlledSnapshot
    }

    const snapshot = store.getSnapshot()
    if (snapshot.multiple === getMultiple()) {
      return snapshot
    }

    return createSelectionSnapshot(snapshot.values, getMultiple())
  }

  function commit(nextValues: readonly SelectionValue[]) {
    const previousSnapshot = getCurrentSnapshot()
    const nextSnapshot = createSelectionSnapshot(nextValues, getMultiple())

    if (valuesEqual(previousSnapshot.values, nextSnapshot.values)) {
      return
    }

    if (isControlled()) {
      controlledSnapshot = nextSnapshot
    }
    store.setSnapshot(nextSnapshot)
    options.onChange?.(nextSnapshot.values, {
      previousValues: previousSnapshot.values,
      changedValues: diffSelectionValues(previousSnapshot.values, nextSnapshot.values),
    })
  }

  function withoutDisabledChanges(nextValues: readonly SelectionValue[]) {
    const disabledValues = getDisabledValues()
    const previousValues = getCurrentSnapshot().values
    const previousDisabledValues = previousValues.filter((value) => disabledValues.has(value))
    const nextEnabledValues = nextValues.filter((value) => !disabledValues.has(value))

    return [...previousDisabledValues, ...nextEnabledValues]
  }

  const controller: SelectionController = {
    getSnapshot: getCurrentSnapshot,
    subscribe: store.subscribe,
    isSelected: (value) => getCurrentSnapshot().values.includes(value),
    isDisabled: (value) => getDisabledValues().has(value),
    select: (value) => {
      if (controller.isDisabled(value)) {
        return
      }

      controller.setValues(getMultiple() ? [...getCurrentSnapshot().values, value] : [value])
    },
    unselect: (value) => {
      if (controller.isDisabled(value)) {
        return
      }

      controller.setValues(getCurrentSnapshot().values.filter((item) => item !== value))
    },
    toggle: (value) => {
      if (controller.isSelected(value)) {
        controller.unselect(value)
        return
      }

      controller.select(value)
    },
    replace: (value) => {
      if (controller.isDisabled(value)) {
        return
      }

      controller.setValues([value])
    },
    setValues: (values) => {
      commit(withoutDisabledChanges(values))
    },
    clear: () => {
      commit(withoutDisabledChanges([]))
    },
    selectAll: (values) => {
      const currentValues = getCurrentSnapshot().values
      controller.setValues(getMultiple() ? [...currentValues, ...values] : values.slice(0, 1))
    },
    unselectAll: (values) => {
      const valueSet = new Set(values)
      controller.setValues(getCurrentSnapshot().values.filter((value) => !valueSet.has(value)))
    },
    toggleAll: (values) => {
      const enabledValues = values.filter((value) => !controller.isDisabled(value))
      const selectedValues = new Set(getCurrentSnapshot().values)
      const shouldSelect = enabledValues.some((value) => !selectedValues.has(value))

      if (shouldSelect) {
        controller.selectAll(enabledValues)
        return
      }

      controller.unselectAll(enabledValues)
    },
  }

  return controller
}
