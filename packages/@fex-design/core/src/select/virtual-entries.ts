import type { SelectionValue } from '../selection/types'
import { groupSelectOptions } from './filter-options'
import type { SelectOption } from './types'

export interface SelectVirtualGroupEntry {
  kind: 'group'
  key: string
  label: string
}

export interface SelectVirtualOptionEntry<TValue extends SelectionValue = SelectionValue> {
  kind: 'option'
  key: string
  option: SelectOption<TValue>
  index: number
}

export type SelectVirtualEntry<TValue extends SelectionValue = SelectionValue> =
  | SelectVirtualGroupEntry
  | SelectVirtualOptionEntry<TValue>

/**
 * Flattens grouped options into the linear sequence a virtualizer can measure.
 * Group labels become measurable entries instead of being dropped in virtual mode.
 * `index` is the option position among all visible options, which is what aria-posinset needs.
 */
export function getSelectVirtualEntries<TValue extends SelectionValue>(
  options: readonly SelectOption<TValue>[],
): SelectVirtualEntry<TValue>[] {
  const entries: SelectVirtualEntry<TValue>[] = []
  let index = 0
  for (const group of groupSelectOptions(options)) {
    if (group.label !== undefined) {
      entries.push({ kind: 'group', key: `group:${group.label}`, label: group.label })
    }
    for (const option of group.options) {
      entries.push({
        kind: 'option',
        key: `option:${String(option.value)}`,
        option,
        index,
      })
      index += 1
    }
  }
  return entries
}

/** Index of the active option inside the flattened entry sequence. */
export function findSelectVirtualActiveIndex<TValue extends SelectionValue>(
  entries: readonly SelectVirtualEntry<TValue>[],
  activeValue: TValue | undefined,
): number {
  if (activeValue === undefined) return -1
  return entries.findIndex((entry) => entry.kind === 'option' && entry.option.value === activeValue)
}
