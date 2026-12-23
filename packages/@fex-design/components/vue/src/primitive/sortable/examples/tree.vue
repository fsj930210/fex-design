<script setup lang="ts">
import {
  sortableTreeDefaultExpandedKeys,
  sortableTreeItems,
  sortableTreeRootContainerId,
} from '@fex-design/docs-shared/sortable-demo'
import {
  SortableOverlay,
  SortableRoot,
  type SortableDropContext,
  type SortableItems,
} from '@fex-design/vue/primitive/sortable'
import { cn } from '@fex-design/utils'
import { ref } from 'vue'
import {
  TreeNode,
  classNames,
  depthOf,
  indent,
  rowHeight,
  sortableTreeTitle,
} from './tree-parts'

/**
 * 树形排序：和 UI 示例用同一套逻辑——不用组件库的 Tree，自己递归拼一棵简单的树。
 * 每层一个 SortableRegion，节点和它的子容器在同一个 DOM 单元里，
 * 所以拖父节点时整棵子树跟着换位。
 * 行区用 core 的实时预览顺序驱动，拖拽过程中就能看到让位与交换。
 */

const rootContainerId = sortableTreeRootContainerId

const items = ref<Record<string, string[]>>({ ...sortableTreeItems })
const expandedKeys = ref<readonly string[]>([...sortableTreeDefaultExpandedKeys])

function toggle(id: string) {
  expandedKeys.value = expandedKeys.value.includes(id)
    ? expandedKeys.value.filter((key) => key !== id)
    : [...expandedKeys.value, id]
}

function onChange(next: SortableItems) {
  items.value = { ...(next as Record<string, string[]>) }
}

// 只在同一层里换位置：容器就是层级，跨层（含拖进自己的子孙）一律不放行。
function canDrop({ snapshot }: SortableDropContext<SortableItems>) {
  return snapshot.activeContainerId === snapshot.overContainerId
}
</script>

<template>
  <SortableRoot
    :items="items"
    :class="cn(classNames.tree, 'w-full gap-0')"
    :can-drop="canDrop"
    @change="onChange"
  >
    <template #default="{ items: previewItems }">
      <SortableRegion :container-id="rootContainerId" :class="classNames.children">
        <TreeNode
          v-for="id in (previewItems as Record<string, string[]>)[rootContainerId] ?? []"
          :key="id"
          :id="id"
          :container-id="rootContainerId"
          :items="previewItems as Record<string, string[]>"
          :expanded-keys="expandedKeys"
          :on-toggle="toggle"
        />
      </SortableRegion>
      <SortableOverlay :class="classNames.overlayShell">
        <template #default="{ activeId }">
          <div
            v-if="activeId"
            :class="cn(classNames.row, classNames.overlayRow)"
            :style="{
              height: `${rowHeight}px`,
              marginInlineStart: `${depthOf(String(activeId)) * indent}px`,
            }"
          >
            <span aria-hidden="true" class="size-5 shrink-0" />
            <span
              class="inline-flex min-w-0 w-max max-w-full items-center truncate rounded-md px-2 py-1 text-sm"
              >{{ sortableTreeTitle(String(activeId)) }}</span
            >
          </div>
        </template>
      </SortableOverlay>
    </template>
  </SortableRoot>
</template>
