import type { PaginationState } from '@fex-design/solid/primitive/table'
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationNavigationButton,
  PaginationPageButton,
  PaginationPageSizeSelect,
  PaginationQuickJumper,
  PaginationRoot,
} from '@fex-design/solid/primitive/pagination'
import {
  paginationJumperGroupClassName,
  paginationTotalClassName,
} from '@fex-design/components-styles/pagination'
import { For } from 'solid-js'

/** 分页示例共用分页条：总数 + 页码 + 页大小 + 跳转。 */
export function TablePaginationBar(props: {
  total: number
  pagination: PaginationState
  onPaginationChange: (next: PaginationState) => void
  pageSizeOptions?: readonly number[]
}) {
  return (
    <PaginationRoot
      total={props.total}
      page={props.pagination.pageIndex + 1}
      pageSize={props.pagination.pageSize}
      onChange={(value) =>
        props.onPaginationChange({ pageIndex: value.page - 1, pageSize: value.pageSize })
      }
    >
      {(snapshot) => (
        <>
          <span data-slot="pagination-total" class={paginationTotalClassName}>
            {snapshot().labels.total(snapshot().total)}
          </span>
          <PaginationContent>
            <PaginationNavigationButton direction="prev" />
            <For each={snapshot().pages}>
              {(item) =>
                item.type === 'page' ? (
                  <PaginationPageButton page={item.page} />
                ) : (
                  <PaginationEllipsis />
                )
              }
            </For>
            <PaginationNavigationButton direction="next" />
          </PaginationContent>
          <PaginationPageSizeSelect options={props.pageSizeOptions ?? [5, 10, 20]} />
          <div data-slot="pagination-jumper" class={paginationJumperGroupClassName}>
            <span>{snapshot().labels.jumpPrefix}</span>
            <PaginationQuickJumper />
            <span>{snapshot().labels.jumpSuffix}</span>
          </div>
        </>
      )}
    </PaginationRoot>
  )
}
