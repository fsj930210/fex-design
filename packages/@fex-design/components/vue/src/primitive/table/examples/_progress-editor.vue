<script setup lang="ts">
import { Button } from '@fex-design/vue/primitive/button'
import { computed, ref } from 'vue'
import type { EditorProps } from './_editing-types'

const props = defineProps<EditorProps>()
const draft = ref(Number(props.value) || 0)
const draftLabel = computed(() => `${draft.value}%`)

function step(delta: number) {
  draft.value = Math.min(100, Math.max(0, draft.value + delta))
}

function handleFocusOut(event: FocusEvent) {
  const group = event.currentTarget as HTMLElement
  if (!group.contains(event.relatedTarget as Node | null)) props.commit(draft.value)
}

function handleKeydown(event: KeyboardEvent) {
  // Enter 交给分组里的按钮自己触发，不在这里统一提交（否则会提交加/减之前的旧值）。
  if (event.key === 'Escape') props.cancel()
}
</script>

<template>
  <div
    role="group"
    aria-label="Edit progress"
    class="inline-flex items-center gap-1"
    @focusout="handleFocusOut"
    @keydown="handleKeydown"
  >
    <Button
      variant="outlined"
      class="h-6 w-6 px-0"
      aria-label="Decrease progress"
      @click="step(-5)"
    >
      −
    </Button>
    <span class="w-10 text-center tabular-nums">{{ draftLabel }}</span>
    <Button
      variant="outlined"
      class="h-6 w-6 px-0"
      aria-label="Increase progress"
      @click="step(5)"
    >
      +
    </Button>
  </div>
</template>
