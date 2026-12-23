<script setup lang="ts" generic="TFeatures extends TableFeatures, TData extends RowData">
import type { TableDensity } from '@fex-design/core/table/density'
import { cn } from '@fex-design/utils'
import {
  type TableLoadingProps,
  type TableRootHandle,
  type TableScrollOptions,
  type TableStickyOptions,
} from '@fex-design/vue/primitive/table'
import type { Cell, Header, Row, RowData, Table as TanStackTable, TableFeatures } from '@tanstack/vue-table'
import {
  computed,
  shallowRef,
  useAttrs,
  type ClassValue,
  type HTMLAttributes,
  type StyleValue,
  type VNode,
  type VNodeChild,
} from 'vue'
import { RenderValue } from '../../primitive/table/helpers/render-value'
import TablePagination from './table-pagination.vue'
import TableRender from './table-render.vue'
import type {
  ColumnDragConfig,
  RowDragConfig,
  TableCellAttrs,
  TableClassNames,
  TableContextMenuOptions,
  TableFooterConfig,
  TableHandle,
  TableHeadAttrs,
  TablePaginationOptions,
  TableScrollPosition,
  TableStyles,
  TableVirtualOptions,
} from './table-types'

defineOptions({ name: 'Table', inheritAttrs: false })

// 这里不引用公开的 TableProps（它基于 Omit<HTMLAttributes> 派生，SFC 编译器无法解析 extends），
// 而是逐项声明渲染层自有 props；DOM 属性与事件通过 attrs 透传到根元素，公开类型仍以 TableProps 为准。
// empty / hoverable 显式 default: undefined：VNodeChild 等联合类型含 boolean，编译出的 prop
// 类型带 Boolean，Vue 的 boolean casting 会把「未传且无 default」的 prop 置为 false 而不是
// undefined——empty 必须区分显式 false（禁用空态）与未传（默认空态），hoverable 未传必须
// 保持 undefined 才能落到 TableRoot 的 true 默认值。其余内容类 props 在模板里用真值判断。
const props = withDefaults(defineProps<{
  table: TanStackTable<TFeatures, TData>
  pagination?: boolean | TablePaginationOptions | undefined
  toolbar?: VNodeChild
  caption?: VNodeChild
  footer?: VNodeChild | TableFooterConfig
  footerSticky?: boolean | undefined
  empty?: VNodeChild | false
  virtual?: boolean | TableVirtualOptions | undefined
  contextMenu?: boolean | TableContextMenuOptions | undefined
  columnDrag?: boolean | ColumnDragConfig | undefined
  rowDrag?: boolean | RowDragConfig<TData> | undefined
  onRow?:
    | ((row: Row<TFeatures, TData>, index: number) => HTMLAttributes | undefined)
    | undefined
  onHeaderRow?:
    | ((
        headerGroup: { headers: Header<TFeatures, TData>[] },
        index: number,
      ) => HTMLAttributes | undefined)
    | undefined
  onCell?: ((cell: Cell<TFeatures, TData>) => TableCellAttrs | undefined) | undefined
  onHeaderCell?: ((header: Header<TFeatures, TData>) => TableHeadAttrs | undefined) | undefined
  onScroll?: ((position: TableScrollPosition) => void) | undefined
  loading?: boolean | TableLoadingProps | undefined
  scroll?: TableScrollOptions | undefined
  border?: boolean | undefined
  striped?: boolean | undefined
  density?: TableDensity | undefined
  sticky?: boolean | TableStickyOptions | undefined
  hoverable?: boolean | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
}>(), { empty: undefined, hoverable: undefined })

const DOM_PROP_KEYS = new Set([
  'id',
  'title',
  'role',
  'tabIndex',
  'onClick',
  'onDoubleClick',
  'onMouseEnter',
  'onMouseLeave',
  'onContextMenu',
  'onKeyDown',
  'onKeyUp',
  'onFocus',
  'onBlur',
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
])

interface MutableTable {
  getFilteredRowModel?: () => { rows: readonly unknown[] }
  getRowModel?: () => { rows: readonly unknown[] }
  setPagination?: (value: { pageIndex: number; pageSize: number }) => void
  resetRowSelection?: () => void
  resetSorting?: () => void
  resetColumnFilters?: () => void
  setGlobalFilter?: (value: undefined) => void
}

const attrs = useAttrs()
// 组件 ref 拿内部 TableRender 的句柄，命令式滚动委托给它，不接触裸 DOM。
const renderHandle = shallowRef<TableRootHandle | null>(null)
const mutableTable = () => props.table as unknown as MutableTable

defineExpose<TableHandle>({
  scrollTo: (options) => renderHandle.value?.scrollTo(options),
  clearSelection: () => mutableTable().resetRowSelection?.(),
  clearSort: () => mutableTable().resetSorting?.(),
  clearFilter: () => {
    mutableTable().resetColumnFilters?.()
    mutableTable().setGlobalFilter?.(undefined)
  },
})

const defaultEmpty = computed(() => (props.empty === undefined ? 'No data' : props.empty))
const renderTable = computed(() => props.table as unknown as TanStackTable<any, any>)

const headerMenu = computed(() => {
  const menu = props.contextMenu
  if (!menu) return undefined
  return {
    table: props.table,
    items: menu === true ? undefined : menu.items,
  }
})

function handleScrollChange(position: { top: number; left: number; max: number }) {
  if (!props.onScroll) return
  props.onScroll(position satisfies TableScrollPosition)
}

const domAttrs = computed(() => {
  const forwarded: Record<string, unknown> = {}
  for (const key of Object.keys(attrs)) {
    if (DOM_PROP_KEYS.has(key) || key.startsWith('data-') || key.startsWith('aria-')) {
      forwarded[key] = attrs[key]
    }
  }
  return forwarded
})
const rootClass = computed(() =>
  cn('flex w-full min-w-0 flex-col gap-3', props.classNames?.root, attrs.class as ClassValue),
)
const rootStyle = computed<StyleValue>(() => [props.styles?.root, attrs.style as StyleValue])
</script>

<template>
  <div data-slot="table-ui" v-bind="domAttrs" :class="rootClass" :style="rootStyle">
    <div
      v-if="props.toolbar"
      data-slot="table-toolbar"
      :class="props.classNames?.toolbar"
      :style="props.styles?.toolbar"
    >
      <RenderValue :value="props.toolbar" />
    </div>
    <TableRender
      ref="renderHandle"
      :table="renderTable"
      :empty="defaultEmpty === false ? undefined : defaultEmpty"
      :class-names="props.classNames"
      :styles="props.styles"
      :loading="props.loading"
      :scroll="props.scroll"
      :border="props.border"
      :striped="props.striped"
      :density="props.density"
      :sticky="props.sticky"
      :hoverable="props.hoverable"
      :caption="props.caption"
      :footer="props.footer"
      :footer-sticky="props.footerSticky"
      :virtual="props.virtual"
      :on-row="props.onRow"
      :on-cell="props.onCell"
      :on-header-cell="props.onHeaderCell"
      :on-header-row="props.onHeaderRow"
      :context-menu="headerMenu"
      :on-scroll="handleScrollChange"
    />
    <TablePagination
      v-if="props.pagination"
      :table="props.table"
      :options="props.pagination"
      :class="cn('w-full', props.classNames?.pagination)"
      :style="props.styles?.pagination"
    />
  </div>
</template>
