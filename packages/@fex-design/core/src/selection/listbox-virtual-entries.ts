import type { NormalizedListboxGroup, NormalizedListboxOption } from './normalize-options'
import type { SelectionValue } from './types'

/**
 * listbox 在虚拟滚动下的可测量条目。
 *
 * 与 select 的同名工具保持同构：分组标题也是可测量条目，option 的 index 是
 * 它在所有可见 option 中的位置，供 aria-posinset/aria-setsize 使用。
 * 分组标题可能是任意节点，key 用分组序号保证稳定且唯一。
 */
export interface ListboxVirtualGroupEntry<TItem> {
  kind: 'group'
  key: string
  label: unknown
}

export interface ListboxVirtualOptionEntry<TItem> {
  kind: 'option'
  key: string
  option: NormalizedListboxOption<TItem>
  index: number
}

export type ListboxVirtualEntry<TItem> =
  | ListboxVirtualGroupEntry<TItem>
  | ListboxVirtualOptionEntry<TItem>

/**
 * 把归一化分组拉平成虚拟器可测量的线性序列。
 * 无标题分组不产生 group 条目；每个 option 记录全局 option 序号。
 */
export function getListboxVirtualEntries<TItem>(
  groups: readonly NormalizedListboxGroup<TItem>[],
): ListboxVirtualEntry<TItem>[] {
  const entries: ListboxVirtualEntry<TItem>[] = []
  let index = 0
  groups.forEach((group, groupIndex) => {
    if (group.label !== undefined) {
      entries.push({ kind: 'group', key: `group:${groupIndex}`, label: group.label })
    }
    for (const option of group.options) {
      entries.push({ kind: 'option', key: `option:${String(option.value)}`, option, index })
      index += 1
    }
  })
  return entries
}

/** 当前 active 值在扁平序列中的位置；未找到返回 -1。 */
export function findListboxVirtualActiveIndex<TItem>(
  entries: readonly ListboxVirtualEntry<TItem>[],
  activeValue: SelectionValue | undefined,
): number {
  if (activeValue === undefined) return -1
  return entries.findIndex((entry) => entry.kind === 'option' && entry.option.value === activeValue)
}
