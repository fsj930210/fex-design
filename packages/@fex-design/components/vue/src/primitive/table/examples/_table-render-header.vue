<script setup lang="ts">
import { TableHeader, TableRow } from '@fex-design/vue/primitive/table'
import { type VNode, type VNodeChild } from 'vue'
import { RenderValue } from '../helpers/render-value'
import TableRenderHeadCell from './_table-render-head-cell.vue'
import { createHeadCell as buildHeadCell } from './_table-render-header-parts'

defineOptions({ name: 'TableRenderHeader' })

const props = defineProps<{
  headerGroups: readonly any[]
  headerClassName: (header: any) => string | undefined
  getHeaderProps?: ((header: any) => Record<string, any> | undefined) | undefined
  wrapHeader?: ((header: any, node: VNode) => VNodeChild) | undefined
}>()

function createHeadCell(header: any): VNode {
  return buildHeadCell(header, props.headerClassName, props.getHeaderProps)
}
</script>

<template>
  <TableHeader>
    <TableRow v-for="group in props.headerGroups" :key="group.id">
      <template v-for="(header, index) in group.headers" :key="`${header.id}-${index}`">
        <RenderValue
          v-if="props.wrapHeader"
          :value="props.wrapHeader(header, createHeadCell(header))"
        />
        <TableRenderHeadCell
          v-else
          :header="header"
          :header-class-name="props.headerClassName"
          :get-header-props="props.getHeaderProps"
        />
      </template>
    </TableRow>
  </TableHeader>
</template>
