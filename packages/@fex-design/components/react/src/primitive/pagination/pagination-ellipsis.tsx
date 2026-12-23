import {
  paginationEllipsisClassName,
  paginationEllipsisJumpIconClassName,
  paginationEllipsisMoreClassName,
} from '@fex-design/components-styles/pagination'
import { usePaginationContext } from './context'
import { cn } from '@fex-design/utils'
import type { ComponentProps, MouseEvent } from 'react'
import { MoreIcon } from '@fex-design/react/icons/more'
import { ChevronsLeftIcon } from '@fex-design/react/icons/chevrons-left'
import { ChevronsRightIcon } from '@fex-design/react/icons/chevrons-right'

export type PaginationEllipsisProps = ComponentProps<'span'> & {
  direction?: 'prev' | 'next' | undefined
}
export function PaginationEllipsis({
  direction,
  className,
  children,
  onClick,
  ...props
}: PaginationEllipsisProps) {
  const { controller, snapshot, size } = usePaginationContext()
  if (direction !== undefined && !snapshot.disabled) {
    const JumpIcon = direction === 'prev' ? ChevronsLeftIcon : ChevronsRightIcon
    return (
      <button
        {...(props as ComponentProps<'button'>)}
        type="button"
        data-slot="pagination-ellipsis"
        data-jump={direction}
        aria-label={props['aria-label'] ?? (direction === 'prev' ? snapshot.labels.jumpPrev : snapshot.labels.jumpNext)}
        className={cn(paginationEllipsisClassName({ size, interactive: true }), className)}
        onClick={(event) => {
          onClick?.(event as unknown as MouseEvent<HTMLSpanElement>)
          if (!event.defaultPrevented) controller.jumpPages(direction)
        }}
      >
        <span className={paginationEllipsisMoreClassName}>{children ?? <MoreIcon />}</span>
        <span className={paginationEllipsisJumpIconClassName}>
          <JumpIcon />
        </span>
      </button>
    )
  }
  return (
    <span
      {...props}
      data-slot="pagination-ellipsis"
      aria-hidden="true"
      className={cn(paginationEllipsisClassName({ size }), className)}
    >
      {children ?? <MoreIcon />}
    </span>
  )
}
