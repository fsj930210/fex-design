<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronRightIcon } from '@fex-design/vue/icons/chevron'
import { Tree } from '@fex-design/vue/ui/tree'
import { Input } from '@fex-design/vue/ui/input'
import {
  filterTreeDemoData,
  getTreeSearchExpandedKeys,
  splitTreeSearchTitle,
} from './_data/tree-search-demo'
const keyword = ref('')
const expandedKeys = ref<readonly (string | number)[]>([])
function search(value: string) {
  keyword.value = value
  expandedKeys.value = getTreeSearchExpandedKeys(value)
}

const treeProps = computed(() => ({
  treeData: filterTreeDemoData(keyword.value),
  expandedKeys: expandedKeys.value,
}))
function toggle(tree: { getFeature<T>(id: string): T | undefined }, key: string | number) {
  tree.getFeature<{ toggle(key: string | number): void }>('expansion')?.toggle(key)
}
</script>
<template>
  <div class="grid w-full gap-space-sm">
    <Input
      :model-value="keyword"
      @update:model-value="search"
      placeholder="Search tree"
      aria-label="Search tree"
    />
    <div class="max-h-64 overflow-y-auto">
      <Tree v-bind="treeProps" @expand="(keys) => (expandedKeys = keys)">
        <template #renderItem="{ item, tree }">
          <span v-if="item.isLeaf" aria-hidden="true" class="size-5 shrink-0" />
          <button
            v-else
            type="button"
            class="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
            :aria-expanded="expandedKeys.includes(item.key)"
            :aria-label="'展开或收起 ' + String(item.data.title)"
            @click.stop="toggle(tree, item.key)"
          >
            <ChevronRightIcon
              class="size-4 transition-transform"
              :class="{ 'rotate-90': expandedKeys.includes(item.key) }"
            />
          </button>
          <span
            class="inline-flex min-w-0 w-max max-w-full items-center truncate rounded-md px-2 py-1 text-sm transition-colors hover:bg-muted-background"
          >
            {{ splitTreeSearchTitle(String(item.data.title), keyword).before
            }}<mark
              v-if="splitTreeSearchTitle(String(item.data.title), keyword).match"
              class="rounded-sm bg-warning/20 px-0.5 text-inherit"
              >{{ splitTreeSearchTitle(String(item.data.title), keyword).match }}</mark
            >{{ splitTreeSearchTitle(String(item.data.title), keyword).after }}
          </span>
        </template>
      </Tree>
    </div>
  </div>
</template>
