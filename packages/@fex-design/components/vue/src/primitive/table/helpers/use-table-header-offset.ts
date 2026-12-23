import { watch } from 'vue'

/** Height of the sticky header, published on the scroll root for the scrollbar bars to consume. */
export const tableHeaderHeightProperty = '--table-header-height'

/**
 * Keeps `--table-header-height` in sync with the table's sticky header so the vertical scrollbar can
 * start below it instead of running across header labels. Measured rather than assumed: a grouped
 * header is several rows tall and row height follows the density of whatever table is rendered.
 *
 * `getRoot` is a getter because the root element can be replaced by conditional markup; the watcher
 * runs after DOM commits, measures once, and hands layout changes (grouped header, font swap, zoom)
 * to a `ResizeObserver`.
 */
export function useTableHeaderOffset(getRoot: () => HTMLElement | null | undefined) {
  watch(
    getRoot,
    (root, _previous, onCleanup) => {
      if (!root) return
      const header = root.querySelector<HTMLElement>('[data-slot="table-header"]')
      if (!header) {
        root.style.removeProperty(tableHeaderHeightProperty)
        return
      }
      const update = () =>
        root.style.setProperty(
          tableHeaderHeightProperty,
          `${header.getBoundingClientRect().height}px`,
        )
      update()
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
      observer?.observe(header)
      onCleanup(() => {
        observer?.disconnect()
        root.style.removeProperty(tableHeaderHeightProperty)
      })
    },
    { flush: 'post' },
  )
}
