import { For, Show } from 'solid-js'
import {
  PaginationRoot,
  PaginationContent,
  PaginationPageButton,
  PaginationNavigationButton,
  PaginationEllipsis,
} from '@fex-design/solid/primitive/pagination'
export default function PaginationHideEllipsisExample() {
  return (
    <div class="grid w-full gap-space-lg">
      <PaginationRoot total={500} defaultPage={10} showEllipsis={false} siblingCount={1}>
        {(snapshot) => (
          <PaginationContent>
            <PaginationNavigationButton direction="prev" />
            <For each={snapshot().pages}>
              {(item) => (
                <Show
                  when={item.type === 'page' ? item : undefined}
                  keyed
                  fallback={<PaginationEllipsis direction={item.type === 'ellipsis' ? item.direction : undefined} />}
                >
                  {(item) => <PaginationPageButton page={item.page} />}
                </Show>
              )}
            </For>
            <PaginationNavigationButton direction="next" />
          </PaginationContent>
        )}
      </PaginationRoot>
    </div>
  )
}
