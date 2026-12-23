/** Height of the sticky header, published on the scroll root for the scrollbar bars to consume. */
export const tableHeaderHeightProperty = '--table-header-height'

/**
 * Keeps `--table-header-height` in sync with the table's sticky header so the vertical scrollbar can
 * start below it instead of running across header labels. Measured rather than assumed: a grouped
 * header is several rows tall and row height follows the density of whatever table is rendered.
 *
 * Svelte 侧返回清理函数，由组件在 `$effect` 里对根元素调用。
 */
export function useTableHeaderOffset(root: HTMLElement): () => void {
  const header = root.querySelector<HTMLElement>('[data-slot="table-header"]')
  if (!header) {
    root.style.removeProperty(tableHeaderHeightProperty)
    return () => {}
  }
  const update = () =>
    root.style.setProperty(
      tableHeaderHeightProperty,
      `${header.getBoundingClientRect().height}px`,
    )
  update()
  // One observer covers mount plus later layout changes (grouped header, font swap, zoom).
  const observer = new ResizeObserver(update)
  observer.observe(header)
  return () => {
    observer.disconnect()
    root.style.removeProperty(tableHeaderHeightProperty)
  }
}
