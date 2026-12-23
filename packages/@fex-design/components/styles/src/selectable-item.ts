/** Shared row protocol for list-like interactive items (listbox, select, menu, ...). */
export const selectableItemClassName = [
  'relative flex min-w-0 cursor-pointer select-none items-center text-start outline-none transition-colors',
  'gap-[var(--selectable-item-gap,0.5rem)]',
  'rounded-[var(--selectable-item-radius,var(--radius-md))]',
  'border border-[var(--selectable-item-border-color,transparent)]',
  'bg-[var(--selectable-item-background,transparent)]',
  'px-[var(--selectable-item-padding-x,0.5rem)] py-[var(--selectable-item-padding-y,0.375rem)]',
  'min-h-[var(--selectable-item-min-height,2rem)]',
  'text-[var(--selectable-item-color,var(--foreground))]',
  'hover:bg-[var(--selectable-item-hover-background,var(--muted-background))]',
  'focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-focus/50',
  'data-[selected=true]:bg-[var(--selectable-item-selected-background,color-mix(in_oklab,var(--primary)_10%,transparent))]',
  'data-[selected=true]:text-[var(--selectable-item-selected-color,var(--primary))]',
  'data-[active=true]:bg-[var(--selectable-item-active-background,var(--muted-background))]',
  'data-[disabled=true]:pointer-events-none data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50',
].join(' ')

/** Kept for consumers that only need the selected-state protocol. */
export const selectableItemSelectedClassName =
  'data-[selected=true]:bg-primary/10 data-[selected=true]:text-primary'
