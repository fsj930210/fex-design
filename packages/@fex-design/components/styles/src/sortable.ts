export const sortableClassName =
  'group/sortable flex flex-col gap-1.5 data-[sortable-activation=handle]:cursor-default'

/**
 * item 与 overlay 共用的盒模型。
 *
 * 浮层是 item 的副本：内距、字号、行内对齐必须和 item 完全一致。写在两处必然
 * 漂移（浮层文字跑到行尾、高度差 2px 都由此而来），所以只在这里定义一次。
 */
const sortableItemBoxClassName = 'flex items-center px-2 py-1.5 text-sm'

/** item 与 overlay 共用的表面：半径、描边、底色、文字色，全部走 CSS 变量。 */
const sortableItemSurfaceClassName =
  'rounded-[var(--sortable-item-radius,var(--radius-md))] border border-[var(--sortable-item-border-color,var(--border))] bg-[var(--sortable-item-background,var(--elevated-background))] text-[var(--sortable-item-color,var(--foreground))]'

export const sortableItemClassName = `${sortableItemBoxClassName} min-h-10 cursor-grab touch-none select-none ${sortableItemSurfaceClassName} shadow-sm transition-[transform,box-shadow,opacity,background-color,border-color,color] hover:bg-[var(--sortable-item-hover-background,var(--muted-background))] hover:shadow-md active:cursor-grabbing group-data-[sortable-activation=handle]/sortable:cursor-default group-data-[sortable-activation=handle]/sortable:active:cursor-default data-[active=true]:opacity-70 data-[active=true]:shadow-lg`

export const sortableHandleClassName =
  'inline-flex size-6 cursor-grab touch-none select-none items-center justify-center rounded-sm text-muted active:cursor-grabbing'

/**
 * 浮层样式：就是 item 本身，只把阴影换成更重的「浮起来」效果。
 *
 * 不要在这里加描边类（`ring-*`）：ring 画在 border 外侧，1px ring + 1px border
 * 会变成 2px 的轮廓，浮层看上去比 item 粗一圈。要「更明显」只能改阴影，不能
 * 改线条粗细——浮层是 item 的副本，副本的轮廓必须和原件一样。
 * 位置、尺寸与位移由 core 用内联样式给出。
 */
export const sortableOverlayClassName = `isolate overflow-hidden ${sortableItemBoxClassName} ${sortableItemSurfaceClassName} shadow-xl`
