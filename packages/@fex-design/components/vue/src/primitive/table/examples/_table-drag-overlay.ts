import { tableClassName, tableContainerClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'

// 浮层外壳：TableRoot 自带滚动容器和边框，浮层既不需要滚动，边框还会从内容盒里扣掉 1px×2，
// 让浮层比原表窄，于是每一列的起点都和原表对不上。描边交给 ring。
export const dragOverlayContainerClassName = cn(
  tableContainerClassName,
  'w-auto border-0 overflow-hidden shadow-xl ring-1 ring-border/70',
)

export const dragOverlayTableClassName = tableClassName
