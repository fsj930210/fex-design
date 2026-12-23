<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
} from '@fex-design/vue/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const PAGE_SIZE = 20
const TOTAL = 100

function makeOptions(offset: number) {
  const count = Math.min(PAGE_SIZE, TOTAL - offset)
  return Array.from({ length: count }, (_, index) => ({
    value: offset + index,
    label: `项目 ${offset + index + 1}`,
  }))
}

const options = ref(makeOptions(0))
const loading = ref(false)
const hasMore = computed(() => options.value.length < TOTAL)
const groups = computed(() =>
  normalizeListboxOptions(options.value, { value: 'value', label: 'label' }),
)

function handleScroll(event: Event) {
  if (!hasMore.value || loading.value) return
  const el = event.currentTarget as HTMLElement
  if (el.scrollTop + el.clientHeight < el.scrollHeight - 40) return
  loading.value = true
  // 模拟请求下一页
  setTimeout(() => {
    options.value = [...options.value, ...makeOptions(options.value.length)]
    loading.value = false
  }, 400)
}
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <div class="max-h-72 overflow-auto" @scroll="handleScroll">
      <ListboxRoot>
        <ListboxList :groups="groups">
          <template #item="{ option }">
            <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          </template>
        </ListboxList>
      </ListboxRoot>
      <p v-if="loading" class="py-2 text-center text-sm text-muted-foreground">加载中…</p>
      <p v-if="!hasMore" class="py-2 text-center text-sm text-muted-foreground">
        已加载全部 {{ TOTAL }} 项
      </p>
    </div>
  </div>
</template>
