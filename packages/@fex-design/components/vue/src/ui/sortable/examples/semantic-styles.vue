<script setup lang="ts">
import { sortableDemoIds } from '@fex-design/docs-shared/sortable-demo'
import { Sortable, SortableHandle, type SortableItems } from '@fex-design/vue/ui/sortable'
import { ref } from 'vue'

const items = ref<string[]>([...sortableDemoIds])

function onChange(next: SortableItems) {
  items.value = next as string[]
}
</script>

<template>
  <div class="grid w-full gap-3">
    <Sortable
      :items="items"
      :class-names="{
        root: 'rounded-lg bg-violet-50/60 p-2',
        item: 'bg-white ring-1 ring-violet-200',
        handle: 'text-violet-500',
        overlay: 'bg-white ring-1 ring-violet-300',
      }"
      :styles="{
        item: { borderRadius: '0.75rem' },
        overlay: { borderRadius: '0.75rem' },
      }"
      @change="onChange"
    >
      <template #default="{ id }">
        {{ id }}
        <SortableHandle />
      </template>
    </Sortable>
    <p class="text-muted-foreground text-xs">
      classNames 与 styles 分别作用于 root、item、handle、overlay。
    </p>
  </div>
</template>
