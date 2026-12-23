import { cn } from '@fex-design/utils'
import type { Column, TableFeatures } from '@tanstack/table-core'
import { ArrowDownIcon } from '../../icons/arrow-down'
import { ArrowUpIcon } from '../../icons/arrow-up'
import { ChevronsUpDownIcon } from '../../icons/chevrons-up-down'
import { Show, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { DefaultFilterIcon } from './table-column-filter-panel'
import { isColumnFilterActive } from './helpers/table-filter-state'

type ColumnLike<TFeatures extends TableFeatures> = Column<TFeatures, any>
type ColumnApi = ColumnLike<any> & Record<string, any>

export type TableSortDirection = 'asc' | 'desc'

/** 传给 `icon` 渲染函数的当前排序状态。 */
export type TableSortState = { sorted: 'none' | TableSortDirection }

export interface TableColumnSortButtonProps<TFeatures extends TableFeatures> {
  column: ColumnLike<TFeatures>
  className?: string | undefined
  style?: JSX.CSSProperties | undefined
  /**
   * 图标出口，二选一：
   * - 传对象：按 none / asc / desc 三态各给一个节点，缺省态回落内置箭头；
   * - 传函数：拿 `TableSortState` 自行渲染（例如同一个 icon 靠高亮表达状态）。
   * 不传时用内置箭头。
   */
  icon?:
    | { none?: JSX.Element; asc?: JSX.Element; desc?: JSX.Element }
    | ((state: TableSortState) => JSX.Element)
    | undefined
}

export function TableColumnSortButton<TFeatures extends TableFeatures>(
  props: TableColumnSortButtonProps<TFeatures>,
) {
  const [local] = splitProps(props, ['column', 'className', 'style', 'icon'])
  // 断言原因：TanStack 的 Column 泛型联合依赖 TFeatures，运行时才能确定启用了哪些 feature；
  // helper 需要按实际挂载的方法读取排序/筛选状态。
  const api = () => local.column as unknown as ColumnApi
  const sorted = () => (api().getIsSorted() as false | TableSortDirection) || 'none'
  const state = (): TableSortState => ({ sorted: sorted() })
  const label = () =>
    sorted() === 'asc'
      ? 'Sorted ascending'
      : sorted() === 'desc'
        ? 'Sorted descending'
        : 'Sort column'
  const iconNode = () => {
    const current = state()
    const icon = local.icon
    if (typeof icon === 'function') return icon(current)
    const custom = icon?.[current.sorted]
    if (custom != null) return custom
    if (current.sorted === 'asc') return <ArrowUpIcon class="size-4" aria-hidden="true" />
    if (current.sorted === 'desc') return <ArrowDownIcon class="size-4" aria-hidden="true" />
    return <ChevronsUpDownIcon class="size-4" aria-hidden="true" />
  }
  return (
    <Show when={api().getCanSort()}>
      {/* No `aria-pressed`: sorting is tri-state, not a toggle. State is carried by the icon
          and by `aria-label` ("Sorted ascending" / "Sorted descending"). */}
      <Button
        type="button"
        aria-label={label()}
        variant="text"
        class={cn(
          'inline-grid size-7 place-items-center rounded hover:bg-muted-background',
          local.className,
        )}
        style={local.style}
        onClick={(event) => api().getToggleSortingHandler()?.(event)}
      >
        {iconNode()}
      </Button>
    </Show>
  )
}

export interface TableColumnFilterTriggerProps<TFeatures extends TableFeatures> {
  column: ColumnLike<TFeatures>
  className?: string | undefined
  style?: JSX.CSSProperties | undefined
  icon?: JSX.Element | undefined
  onOpen?: ((column: ColumnLike<TFeatures>) => void) | undefined
}

export function TableColumnFilterTrigger<TFeatures extends TableFeatures>(
  props: TableColumnFilterTriggerProps<TFeatures>,
) {
  const [local] = splitProps(props, ['column', 'className', 'style', 'icon', 'onOpen'])
  // 断言原因同 TableColumnSortButton：feature 方法在运行时按 TFeatures 挂载。
  const api = () => local.column as unknown as ColumnApi
  // Empty string / empty array are "no filter" states the form controls emit when cleared, so they
  // must not light the icon up (`isColumnFilterActive` owns that judgement for the panel too).
  const active = () => isColumnFilterActive(api().getFilterValue())
  const iconNode = () =>
    local.icon ?? (api().columnDef as any).meta?.filterIcon ?? <DefaultFilterIcon active={active()} />
  return (
    <Show when={api().getCanFilter()}>
      <Button
        type="button"
        aria-label={active() ? 'Filter column (active)' : 'Filter column'}
        data-active={active() || undefined}
        variant="text"
        class={cn(
          'inline-grid size-7 place-items-center rounded hover:bg-muted-background data-[active=true]:text-primary',
          local.className,
        )}
        style={local.style}
        onClick={() => local.onOpen?.(local.column)}
      >
        {iconNode()}
      </Button>
    </Show>
  )
}
