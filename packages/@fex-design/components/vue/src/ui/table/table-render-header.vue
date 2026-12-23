<script setup lang="ts">
import { TableColumnContextMenu, TableHead, TableHeader, TableRow } from '@fex-design/vue/primitive/table'
import { cn } from '@fex-design/utils'
import type { Table } from '@tanstack/vue-table'
import { cloneVNode, h, type ClassValue, type HTMLAttributes, type StyleValue, type VNode } from 'vue'
import type { VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import { RenderValue } from '../../primitive/table/helpers/render-value'
import TableRenderHeadCell from './table-render-head-cell.vue'
import { partClass } from './table-render-part'
import type { TableClassNames, TableStyles } from './table-types'

defineOptions({ name: 'TableRenderHeader' })

type HeaderGroup = { id: string; headers: any[] }
interface HeaderMenu {
  table: any
  items?: readonly ('pin' | 'visibility' | 'autosize' | 'sort')[] | undefined
}

const props = defineProps<{
  table: Table<any, any>
  headerGroups: readonly HeaderGroup[]
  headerClassName: (header: any) => string | undefined
  onHeaderCell?: ((header: any) => HTMLAttributes | undefined) | undefined
  onHeaderRow?:
    | ((headerGroup: { headers: any[] }, index: number) => HTMLAttributes | undefined)
    | undefined
  contextMenu?: HeaderMenu | undefined
  classNames?: TableClassNames | undefined
  styles?: TableStyles | undefined
  columnWindow?: VirtualColumnWindow | undefined
  headerColumnIndex?: ((header: any) => number) | undefined
}>()

function headerSpan(header: any) {
  const span = header.column.columnDef.meta?.span
  return span && typeof span === 'object'
    ? (span as { colSpan?: number; rowSpan?: number; hidden?: boolean })
    : undefined
}

function visibleHeaders(headers: readonly any[]) {
  const window = props.columnWindow
  return headers.filter((header) => {
    if (headerSpan(header)?.hidden === true || props.onHeaderCell?.(header)?.hidden === true) {
      return false
    }
    if (!window?.virtualized || !props.headerColumnIndex) return true
    const index = props.headerColumnIndex(header)
    return index >= window.start && index < window.end
  })
}

function placeholderStyle(width: number | undefined) {
  return width === undefined ? undefined : { width: `${width}px`, padding: 0 }
}

function cellProps(header: any) {
  return {
    table: props.table,
    header,
    headerClassName: props.headerClassName,
    onHeaderCell: props.onHeaderCell,
    classNames: props.classNames,
    styles: props.styles,
  }
}

function createHeadCell(header: any): VNode {
  return h(TableRenderHeadCell, cellProps(header))
}

function wrapWithMenu(header: any, node: VNode): VNode {
  const menu = props.contextMenu!
  return h(TableColumnContextMenu as any, {
    column: header.column,
    table: menu.table,
    ...(menu.items ? { items: menu.items } : {}),
    trigger: (triggerProps: Record<string, unknown>) => {
      const { type: _type, ...rest } = triggerProps
      return cloneVNode(node, rest as Record<string, unknown>)
    },
  }) as VNode
}

function headerRowExtra(group: HeaderGroup, index: number) {
  return props.onHeaderRow?.(group, index)
}
function headerRowAttrs(group: HeaderGroup, index: number): Record<string, unknown> {
  const { class: _class, style: _style, ...rest } = (headerRowExtra(group, index) ?? {}) as Record<
    string,
    unknown
  >
  return rest
}
function headerRowClass(group: HeaderGroup, index: number) {
  return cn(
    partClass('headerRow', undefined, props.classNames),
    headerRowExtra(group, index)?.class as ClassValue,
  )
}
function headerRowStyle(group: HeaderGroup, index: number): StyleValue {
  return [props.styles?.headerRow, headerRowExtra(group, index)?.style as StyleValue]
}
</script>

<template>
  <TableHeader :class="partClass('header', undefined, props.classNames)" :style="props.styles?.header">
    <TableRow
      v-for="(group, groupIndex) in props.headerGroups"
      :key="group.id"
      v-bind="headerRowAttrs(group, groupIndex)"
      :class="headerRowClass(group, groupIndex)"
      :style="headerRowStyle(group, groupIndex)"
    >
      <TableHead
        v-if="props.columnWindow?.virtualized && props.columnWindow.leadingWidth > 0"
        aria-hidden="true"
        :style="placeholderStyle(props.columnWindow.leadingWidth)"
      />
      <template v-for="(header, index) in visibleHeaders(group.headers)" :key="`${header.id}-${index}`">
        <RenderValue
          v-if="props.contextMenu"
          :value="wrapWithMenu(header, createHeadCell(header))"
        />
        <TableRenderHeadCell v-else v-bind="cellProps(header)" />
      </template>
      <TableHead
        v-if="props.columnWindow?.virtualized && props.columnWindow.trailingWidth > 0"
        aria-hidden="true"
        :style="placeholderStyle(props.columnWindow.trailingWidth)"
      />
    </TableRow>
  </TableHeader>
</template>
