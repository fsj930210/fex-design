// Public knobs, all with the previous hard-coded value as the fallback so nothing shifts until a
// caller overrides them: `--table-radius`, `--table-row-height`, `--table-cell-padding-x`,
// `--table-cell-padding-y`, `--table-border-color`, `--table-header-background`,
// `--table-striped-background`, `--table-row-hover-background`, `--table-empty-height`,
// `--table-sticky-offset`, `--table-sticky-scroll-offset`. They are read as `var(--x, default)` on
// the components instead of being declared here, so a single override on the container reaches every
// cell without the container needing to restate the defaults.
export const tableContainerClassName = [
  'relative w-full overflow-x-auto rounded-[var(--table-radius,var(--radius-md))] border border-[var(--table-border-color,var(--border))] bg-background text-foreground',
  '[&_th]:h-[var(--table-row-height,2.5rem)] [&_th]:px-[var(--table-cell-padding-x,0.75rem)]',
  '[&_td]:h-[var(--table-row-height,2.5rem)] [&_td]:px-[var(--table-cell-padding-x,0.75rem)] [&_td]:py-[var(--table-cell-padding-y,0.5rem)]',
].join(' ')

// Display variants duplicated from data-table's cva on purpose: table is the replacement for the
// data-table transition layer and must not import it. Both live on the container so their
// descendant selectors also reach rowSpan / colSpan cells, which the row/head class cannot.
// bordered: every cell draws an inline-end and bottom edge, producing a real grid; the short
// `after` header separator is replaced by those edges. The container gives up its own right/bottom
// border so the cells' edges become the outer frame. Dropping the *DOM* last child's border instead
// (what data-table does) breaks on merged rows: a row below a rowSpan has fewer cells, so its last
// cell is not the visual last column and the seam to the spanned cell loses its line.
export const tableBorderedClassName = [
  'border-e-0 border-b-0',
  '[&_th]:border-e [&_th]:border-b [&_th]:border-[var(--table-border-color,var(--border))]',
  '[&_td]:border-e [&_td]:border-b [&_td]:border-[var(--table-border-color,var(--border))]',
  '[&_th]:after:hidden',
  // tableBodyClassName removes the bottom edge of each tbody's last row; the grid needs it back.
  '[&_tbody>tr:last-child>td]:border-b',
].join(' ')

export const tableStripedClassName =
  // The default lives in the `var()` fallback, not in a `[--table-striped-background:…]` declaration:
  // a caller overriding the variable on the container would otherwise race with that declaration on
  // the same element, where the winner depends on generated class order.
  '[&_tbody_tr:nth-child(even)]:bg-[var(--table-striped-background,color-mix(in_oklab,var(--muted-background)_35%,transparent))]'

// `border-separate` is deliberate: a collapsed border model hoists cell borders into a table-level
// paint layer, which punches hairline gaps through sticky bands (pinned rows, sticky header) and lets
// the scrolled rows show through. Separated borders keep every row's background and border in its own
// paint box, so a sticky section is opaque edge to edge. Borders therefore live on the cells.
export const tableClassName = 'w-full table-fixed border-separate border-spacing-0 text-sm'

// `top` reads `--table-sticky-offset` instead of a literal `0`: page-level sticky (`TableRoot sticky`)
// has to clear a fixed app header, and the value has to reach the sticky `thead` from the container.
export const tableHeaderClassName =
  'sticky top-[var(--table-sticky-offset,0px)] z-30 bg-[var(--table-header-background,var(--muted-background))] text-foreground [&_th]:font-semibold [&>tr:last-child>th]:border-b [&>tr:last-child>th]:border-[var(--table-border-color,var(--border))]'

export const tableBodyClassName = 'bg-background text-foreground [&_tr:last-child>td]:border-b-0'

export const tableFooterClassName =
  'bg-muted-background/50 font-medium text-foreground [&>tr>td]:border-t [&>tr>td]:border-[var(--table-border-color,var(--border))]'

// Sticky summary: the footer row stays at the bottom of the scroll area instead of scrolling away.
// Sticky lives on the `<tr>`, not on `<tfoot>` — a sticky row *group* still loses the repaint race
// against scrolling rows in Blink (same reason pinned rows stick per row), and the offset lets a
// page-level fixed footer push it up (`sticky.offsetScroll`). Cells need an opaque background:
// the default footer tint is semi-transparent, so rows would read through the pinned band.
export const tableFooterStickyClassName = [
  '[&>tr]:sticky',
  '[&>tr]:bottom-[var(--table-sticky-scroll-offset,0px)]',
  '[&>tr]:z-20',
  // Sticky rows still lose the repaint race against scrolling body cells in Blink: give every
  // footer cell its own stacking level so it paints above the rows underneath. Pinned cells
  // carry an inline z-index of 3, so they stay above these z-2 footer cells.
  '[&>tr>td]:relative',
  '[&>tr>td]:z-[2]',
  '[&>tr>td]:bg-muted-background',
].join(' ')

export const tableRowClassName =
  '[&>td]:border-b [&>td]:border-[var(--table-border-color,var(--border))] transition-colors hover:bg-[var(--table-row-hover-background,color-mix(in_oklab,var(--muted-background)_50%,transparent))] has-aria-expanded:bg-muted-background/50 data-[state=selected]:bg-muted-background'

export const tableHeadClassName = [
  'relative select-none bg-[var(--table-header-background,var(--muted-background))] text-start align-middle font-semibold whitespace-nowrap text-foreground',
  // Column separator: a 2px line occupying 30% of the header height and vertically centred,
  // the way ag-grid draws header separators (--ag-header-column-separator-width: 2px,
  // -height: 30%). A full-height 1px rule reads like a table grid; this reads as a divider
  // between header labels.
  'after:pointer-events-none after:absolute after:top-1/2 after:end-0 after:h-[30%] after:w-[2px] after:-translate-y-1/2 after:bg-foreground/15 after:content-[""]',
  '[&:last-child]:after:hidden [&:has([role=checkbox])]:pr-0',
].join(' ')

// 表头已经用 `after` 画了列分隔线，拖拽手柄只叠加透明命中区和光标反馈，
// 不再绘制第二条线，避免 resize 模式下表头出现两条粗细不同的分隔线。
export const tableColumnResizeHandleClassName = [
  'absolute inset-y-0 end-0 z-10 w-2 cursor-ew-resize touch-none select-none',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50',
].join(' ')

// onEnd 模式拖动中不提交列宽，用临时参考线 + 宽度气泡给出即时反馈；
// 松手后 TanStack 提交真实尺寸，这两个节点随 resizing 状态一起卸载。
export const tableColumnResizePreviewClassName = 'pointer-events-none fixed z-50 w-px bg-primary'

export const tableColumnResizePreviewLabelClassName =
  'absolute top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-primary px-1.5 py-0.5 text-[10px] leading-none font-medium text-primary-foreground shadow-sm'

export const tableCellClassName =
  'relative align-middle font-normal whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0'

// `truncate` on an inner block, not on `td` / `th`. Both cells carry the pinned edge shadow as a
// 32px band hanging outside the box (`after:-end-8`), and `overflow: hidden` on the cell would clip
// it; a block child keeps the cell's overflow visible and still gets a box of the column width under
// `table-fixed`, which is what `text-overflow` needs.
export const tableCellEllipsisClassName = 'block overflow-hidden text-ellipsis whitespace-nowrap'
export const tableHeadEllipsisClassName = 'block overflow-hidden text-ellipsis whitespace-nowrap'

export const tablePinnedCellClassName = 'sticky z-20 overflow-visible bg-background'
export const tablePinnedHeaderCellClassName =
  'bg-[var(--table-header-background,var(--muted-background))]'
// Copied from the data-table transition layer: a 32px after layer carries the inset shadow,
// so the pinned edge reads as an overlay instead of a hard cut against the scroll seam.
export const tablePinnedStartEdgeClassName =
  'after:pointer-events-none after:absolute after:inset-y-0 after:-end-8 after:w-8 after:shadow-[inset_10px_0_8px_-8px_rgb(15_23_42_/_0.18)] after:content-[""]'
export const tablePinnedEndEdgeClassName =
  'after:pointer-events-none after:absolute after:inset-y-0 after:-start-8 after:w-8 after:shadow-[inset_-10px_0_8px_-8px_rgb(15_23_42_/_0.18)] after:content-[""]'
// A cell whose end edge sits on a pin seam must not paint its column separator: the 2px tick would
// land inside the edge band and read as a stray mark on top of the shadow.
export const tablePinnedSeamHeaderCellClassName = 'after:hidden'
// Header cells already own their `after` divider, so the header edge band uses `before`.
export const tablePinnedHeaderStartEdgeClassName =
  'before:pointer-events-none before:absolute before:inset-y-0 before:-end-8 before:w-8 before:shadow-[inset_10px_0_8px_-8px_rgb(15_23_42_/_0.18)] before:content-[""]'
export const tablePinnedHeaderEndEdgeClassName =
  'before:pointer-events-none before:absolute before:inset-y-0 before:-start-8 before:w-8 before:shadow-[inset_-10px_0_8px_-8px_rgb(15_23_42_/_0.18)] before:content-[""]'

export const tableCaptionClassName = 'mt-4 text-sm text-muted-foreground'

// Loading covers the body area only: the sticky header stays readable and the rows underneath stay
// in the DOM, so a refresh keeps the column widths, the table height and the scroll position. The
// top edge is the header height, which the root writes inline (it is a measured CSS variable).
// `z-30` clears pinned cells and rows, while the scrollbar bars stay above it at `z-40`.
export const tableLoadingClassName =
  'absolute inset-x-0 bottom-0 z-30 flex items-center justify-center gap-2 bg-background/70 text-sm text-muted-foreground backdrop-blur-[1px]'

// The empty state is a body row, not a block below the table: it spans every column so the header,
// the column widths and the frame stay exactly as they are with data. It lives on an inner block
// because the container's `[&_td]:h-10` / `[&_td]:py-2` out-specify any height set on the cell.
export const tableEmptyClassName =
  'flex h-[var(--table-empty-height,8rem)] items-center justify-center text-sm text-muted-foreground'

// Row pinning sticks each pinned <tr>, never the <tbody> band. A sticky row *group* still loses the
// repaint race against the scrolling rows in Blink: the row group is shifted to its sticky position
// but the centre rows keep painting over it, so scrolled text bleeds across the band in horizontal
// slivers. A sticky row is repainted as its own layer, exactly like the data-table implementation.
// Each cell re-declares `relative z-20` so hit-testing and painting agree with the row's stacking.
export const tablePinnedRowClassName =
  'sticky z-20 bg-background [&>td]:relative [&>td]:z-20 [&>td]:bg-background'
// A pinned row that borders scrolling content casts its shadow *outside* itself, the way the column
// edge does: a 32px `after` band hangs off the boundary row and carries an inset shadow, so the
// pinned row reads as an overlay instead of a hard cut. An inside-the-cell shadow would only darken
// the row's own last pixels and be invisible against the row border.
export const tablePinnedTopRowEdgeClassName = [
  '[&>td]:after:pointer-events-none',
  '[&>td]:after:absolute',
  '[&>td]:after:inset-x-0',
  '[&>td]:after:-bottom-8',
  '[&>td]:after:h-8',
  '[&>td]:after:shadow-[inset_0_10px_8px_-8px_rgb(15_23_42_/_0.18)]',
  '[&>td]:after:content-[""]',
].join(' ')
export const tablePinnedBottomRowEdgeClassName = [
  '[&>td]:after:pointer-events-none',
  '[&>td]:after:absolute',
  '[&>td]:after:inset-x-0',
  '[&>td]:after:-top-8',
  '[&>td]:after:h-8',
  '[&>td]:after:shadow-[inset_0_-10px_8px_-8px_rgb(15_23_42_/_0.18)]',
  '[&>td]:after:content-[""]',
].join(' ')
