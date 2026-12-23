import { createEffect, createSignal, onCleanup } from 'solid-js'

/** Height of the sticky header, published on the scroll root for the scrollbar bars to consume. */
export const tableHeaderHeightProperty = '--table-header-height'

/**
 * Keeps `--table-header-height` in sync with the table's sticky header so the vertical scrollbar can
 * start below it instead of running across header labels. Measured rather than assumed: a grouped
 * header is several rows tall and row height follows the density of whatever table is rendered.
 *
 * Returns a callback ref: attach it to the scroll root (the element holding the sticky header).
 * The element is kept in a signal so replacing the root (e.g. toggling `sticky`) re-measures the
 * new subtree and releases the old observer.
 */
export function useTableHeaderOffset<T extends HTMLElement>() {
  const [root, setRoot] = createSignal<T>()
  createEffect(() => {
    const element = root()
    if (!element) return
    const header = element.querySelector<HTMLElement>('[data-slot="table-header"]')
    if (!header) {
      element.style.removeProperty(tableHeaderHeightProperty)
      return
    }
    const update = () =>
      element.style.setProperty(
        tableHeaderHeightProperty,
        `${header.getBoundingClientRect().height}px`,
      )
    update()
    // One observer covers mount plus later layout changes (grouped header, font swap, zoom).
    const observer = new ResizeObserver(update)
    observer.observe(header)
    onCleanup(() => {
      observer.disconnect()
      element.style.removeProperty(tableHeaderHeightProperty)
    })
  })
  return setRoot
}
