import type { TreeKey, TreeOptions } from '@fex-design/core/tree/types'
import { isColumnVisible, setColumnsVisibility } from '@fex-design/core/table/column-visibility-model'
import { useSortable } from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import { computed, ref, watch, type ComputedRef, type StyleValue } from 'vue'
import {
  GROUP_KEY_PREFIX,
  isGroupKey,
  panelTreeFeatures,
} from './table-columns-panel-helpers'
import type { PanelGroup, PanelTreeNode } from './table-columns-panel.types'
import type { Table } from '@tanstack/vue-table'

type SortEntry = {
  ref?: ((element: unknown) => void) | undefined
  attrs: Record<string, unknown>
}

export interface UseTableColumnsPanelTreeOptions {
  model: ComputedRef<{
    treeData: PanelTreeNode[]
    groupsByKey: Map<string, PanelGroup>
    checkedKeys: TreeKey[]
  }>
  columnById: ComputedRef<Map<string, any>>
  sortable: ReturnType<typeof useSortable<string[]>>
  table: Table<any, any>
  enableReorder: () => boolean
  showCheckbox: () => boolean
}

/**
 * 面板树模型与交互：展开/勾选状态、Tree options、渲染辅助函数、拖拽浮层。
 * 独立于 columns/sortable 接线，模板只消费这里返回的只读视图与回调。
 */
export function useTableColumnsPanelTree(options: UseTableColumnsPanelTreeOptions) {
  const { model, columnById, sortable } = options
  const tableApi = () => options.table as any

  const treeData = computed(() => model.value.treeData)
  const groupsByKey = computed(() => model.value.groupsByKey)
  const checkedKeys = computed(() => model.value.checkedKeys)

  // 用组件库的 Tree 表达“分组 → 列”的父子关系；搜索结果变化时补进新分组，保留用户手动折叠状态。
  const groupKeys = computed(() =>
    treeData.value.filter((node) => node.children).map((node) => String(node.key)),
  )
  const expandedKeys = ref<readonly TreeKey[]>([])
  watch(
    groupKeys,
    (keys) => {
      const known = new Set(keys)
      const retained = expandedKeys.value.filter((key) => known.has(String(key)))
      const missing = keys.filter((key) => !retained.some((existing) => String(existing) === key))
      expandedKeys.value = missing.length ? [...retained, ...missing] : retained
    },
    { immediate: true },
  )
  function handleExpandedKeysChange(keys: readonly TreeKey[]) {
    expandedKeys.value = keys
  }

  // Tree 的勾选是级联的：checkedKeys 里包含被勾选的叶列，写回 TanStack 的显隐状态即可。
  // 只更新树里实际出现的列，搜索过滤掉的列保持原状。
  function handleCheckedKeysChange(keys: readonly TreeKey[]) {
    const checked = new Set(keys.map(String))
    const represented: any[] = []
    for (const group of groupsByKey.value.values()) represented.push(...group.columns)
    for (const node of treeData.value) {
      if (!node.children) represented.push(columnById.value.get(String(node.key)))
    }
    const visibility: Record<string, boolean> = {}
    for (const column of represented) {
      if (!column) continue
      visibility[column.id] = checked.has(column.id)
    }
    setColumnsVisibility(tableApi(), visibility)
  }

  const treeOptions = computed<TreeOptions<PanelTreeNode>>(() => ({
    treeData: treeData.value,
    features: panelTreeFeatures,
    expandedKeys: expandedKeys.value,
    onExpandedKeysChange: handleExpandedKeysChange,
    checkedKeys: checkedKeys.value,
    onCheckedKeysChange: handleCheckedKeysChange,
  }))

  function itemKeyOf(item: { key: TreeKey }) {
    return String(item.key)
  }
  function isGroupItem(item: { isLeaf?: boolean }) {
    return !item.isLeaf
  }
  function dragLabel(item: { key: TreeKey; title: unknown; isLeaf?: boolean }) {
    const key = String(item.key)
    return isGroupItem(item) ? `Drag ${String(item.title)}` : `Drag ${key}`
  }
  function toggleLabel(item: { key: TreeKey; title: unknown; isLeaf?: boolean }) {
    const key = String(item.key)
    return isGroupItem(item) ? `Toggle ${String(item.title)}` : `Toggle ${key}`
  }
  function groupFor(key: string) {
    return groupsByKey.value.get(key)
  }
  function groupCountText(key: string) {
    const group = groupFor(key)
    if (!group) return undefined
    return `${group.columns.filter(isColumnVisible).length}/${group.columns.length}`
  }

  const sortRowCache = new Map<string, SortEntry>()
  const sortHandleCache = new Map<string, SortEntry>()
  function sortRow(key: string): SortEntry | undefined {
    if (!options.enableReorder()) return undefined
    let entry = sortRowCache.get(key)
    if (!entry) {
      const { ref: rowRef, ...attrs } = sortable.getItemProps(key) as Record<string, any>
      entry = { ref: rowRef, attrs }
      sortRowCache.set(key, entry)
    }
    return entry
  }
  function sortHandle(key: string): SortEntry {
    let entry = sortHandleCache.get(key)
    if (!entry) {
      const { ref: handleRefFn, ...attrs } = sortable.getHandleProps(key) as Record<string, any>
      entry = { ref: handleRefFn, attrs }
      sortHandleCache.set(key, entry)
    }
    return entry
  }
  function rowAttrs(state: { itemProps: Record<string, any> }, itemKey: string) {
    const sort = sortRow(itemKey)
    const { class: itemClass, style: itemStyle, ...rest } = state.itemProps
    return {
      ...rest,
      ...(sort?.attrs ?? {}),
      class: cn(itemClass, 'pr-1'),
      style: [itemStyle, (sort?.attrs as any)?.style],
    }
  }
  function setRowRef(
    element: unknown,
    setItemRef: ((element: any) => void) | undefined,
    sortRef: ((element: unknown) => void) | undefined,
  ) {
    setItemRef?.(element)
    sortRef?.(element)
  }
  function setHandleRef(instance: unknown, itemKey: string) {
    const element =
      instance instanceof HTMLElement
        ? instance
        : (instance as { $el?: unknown } | null)?.$el instanceof HTMLElement
          ? (instance as { $el: HTMLElement }).$el
          : null
    sortHandle(itemKey).ref?.(element)
  }

  const dragOverlay = computed(() => {
    const activeKey = sortable.activeId.value
    if (!options.enableReorder() || !sortable.dragging.value || activeKey == null) return null
    const key = String(activeKey)
    const isGroupActive = isGroupKey(key)
    const activeGroup = isGroupActive ? groupFor(key) : undefined
    const activeColumn = isGroupActive ? undefined : columnById.value.get(key)
    const label = isGroupActive
      ? (activeGroup?.label ?? key.slice(GROUP_KEY_PREFIX.length))
      : (activeColumn?.id ?? key)
    const count = activeGroup
      ? `${activeGroup.columns.filter(isColumnVisible).length}/${activeGroup.columns.length}`
      : undefined
    return {
      label,
      count: options.showCheckbox() ? count : undefined,
      style: sortable.getOverlayStyle() as StyleValue,
    }
  })

  return {
    treeOptions,
    dragOverlay,
    itemKeyOf,
    isGroupItem,
    dragLabel,
    toggleLabel,
    groupCountText,
    rowAttrs,
    setRowRef,
    sortRow,
    sortHandle,
    setHandleRef,
  }
}
