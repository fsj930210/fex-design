import type { SelectionValue } from './types'

/**
 * listbox UI 数据源的字段映射。
 *
 * 与 Select 的同名契约保持同构，但 label 不做字符串化：listbox 的 label 是
 * FrameworkNode，可以承载图标、头像或两行说明，归一化只负责取值并原样透传。
 */
export interface ListboxFieldNames<TItem> {
  value: keyof TItem
  label: keyof TItem
  disabled?: keyof TItem
  group?: keyof TItem
}

/** 分组项：以分组标题字段作为分组标题，options 为子项。 */
export interface ListboxGroupInput<TItem> {
  label: unknown
  options: readonly TItem[]
}

/** 归一化后的单个条目；label 保留数据源原值，data 指向原始数据项。 */
export interface NormalizedListboxOption<TItem> {
  value: SelectionValue
  label: unknown
  disabled: boolean
  data: TItem
}

/** 归一化后的分组；label 为 undefined 时表示无分组，UI 不渲染 Group 层。 */
export interface NormalizedListboxGroup<TItem> {
  label: unknown
  options: NormalizedListboxOption<TItem>[]
}

function isGroup<TItem>(
  item: TItem | ListboxGroupInput<TItem>,
): item is ListboxGroupInput<TItem> {
  return typeof item === 'object' && item !== null && 'options' in item && Array.isArray(item.options)
}

/**
 * 归一化 listbox 数据源，输出按首次出现顺序排列的分组列表。
 *
 * 分组判定与 Select 一致：含 options 子数组的项视为分组，其 label 作为分组标题；
 * 平铺项可按 group 字段聚合。重复 group 键合并到首次出现的位置。
 */
export function normalizeListboxOptions<TItem>(
  items: readonly (TItem | ListboxGroupInput<TItem>)[],
  fieldNames: ListboxFieldNames<TItem>,
): NormalizedListboxGroup<TItem>[] {
  const groups: NormalizedListboxGroup<TItem>[] = []
  const groupIndex = new Map<unknown, number>()
  const disabledField = fieldNames.disabled ?? ('disabled' as keyof TItem)
  const groupField = fieldNames.group ?? ('group' as keyof TItem)

  const toOption = (item: TItem): NormalizedListboxOption<TItem> => ({
    value: item[fieldNames.value] as unknown as SelectionValue,
    label: item[fieldNames.label],
    disabled: Boolean(item[disabledField]),
    data: item,
  })

  for (const item of items) {
    if (isGroup(item)) {
      groups.push({ label: item.label, options: item.options.map(toOption) })
      continue
    }

    const key = item[groupField]
    if (key === undefined || key === null) {
      groups.push({ label: undefined, options: [toOption(item)] })
      continue
    }

    const existingIndex = groupIndex.get(key)
    if (existingIndex !== undefined) {
      const existing = groups[existingIndex]
      if (existing) {
        existing.options.push(toOption(item))
        continue
      }
    }

    const group: NormalizedListboxGroup<TItem> = { label: key, options: [toOption(item)] }
    groupIndex.set(key, groups.length)
    groups.push(group)
  }

  return groups
}
