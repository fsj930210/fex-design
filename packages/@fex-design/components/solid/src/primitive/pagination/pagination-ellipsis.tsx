import {
  paginationEllipsisClassName,
  paginationEllipsisJumpIconClassName,
  paginationEllipsisMoreClassName,
} from '@fex-design/components-styles/pagination'
import { usePaginationContext } from './context'
import { cn } from '@fex-design/utils'
import type { JSX } from 'solid-js'
import { splitProps, Show } from 'solid-js'
import { callEventHandler } from '@fex-design/solid/primitives/call-event-handler'
import { MoreIcon } from '@fex-design/solid/icons/more'
import { ChevronsLeftIcon } from '@fex-design/solid/icons/chevrons-left'
import { ChevronsRightIcon } from '@fex-design/solid/icons/chevrons-right'

export type PaginationEllipsisProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  direction?: 'prev' | 'next' | undefined
}
export function PaginationEllipsis(props: PaginationEllipsisProps) {
  const { controller, snapshot, size } = usePaginationContext()
  const [local, rest] = splitProps(props, ['class', 'children', 'direction', 'onClick'])
  const interactive = () => local.direction !== undefined && !snapshot().disabled
  return (
    <Show
      when={interactive() && local.direction}
      fallback={
        <span
          {...rest}
          aria-hidden
          data-slot="pagination-ellipsis"
          class={cn(paginationEllipsisClassName({ size: size() }), local.class)}
        >
          {local.children ?? <MoreIcon />}
        </span>
      }
    >
      {(direction) => (
        <button
          {...(rest as JSX.HTMLAttributes<HTMLButtonElement>)}
          type="button"
          data-slot="pagination-ellipsis"
          data-jump={direction()}
          aria-label={
            rest['aria-label'] ??
            (direction() === 'prev' ? snapshot().labels.jumpPrev : snapshot().labels.jumpNext)
          }
          class={cn(paginationEllipsisClassName({ size: size(), interactive: true }), local.class)}
          onClick={(event) => {
            callEventHandler(local.onClick, event)
            if (!event.defaultPrevented) controller.jumpPages(direction())
          }}
        >
          <span class={paginationEllipsisMoreClassName}>{local.children ?? <MoreIcon />}</span>
          <span class={paginationEllipsisJumpIconClassName}>
            <Show when={direction() === 'prev'} fallback={<ChevronsRightIcon />}>
              <ChevronsLeftIcon />
            </Show>
          </span>
        </button>
      )}
    </Show>
  )
}
