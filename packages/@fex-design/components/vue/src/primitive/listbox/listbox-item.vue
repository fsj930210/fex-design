<script setup lang="ts">
import { listboxItemClassName } from '@fex-design/components-styles/listbox'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import { computed, useAttrs } from 'vue'
import { useCoreStore } from '@fex-design/vue/composables/use-core-store'
import { provideListItemContext, useListboxContext } from './context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    value: SelectionValue
    disabled?: boolean | undefined
    posinset?: number | undefined
    setsize?: number | undefined
  }>(),
  { disabled: false },
)
const emit = defineEmits<{ select: [value: SelectionValue] }>()

const attrs = useAttrs()
const context = useListboxContext('ListboxItem')
const navSnapshot = useCoreStore(context.nav)
const state = computed(() => context.getSnapshot())
const selected = computed(() => state.value.values.includes(props.value))
const itemDisabled = computed(() => props.disabled || context.disabled)
// 条目交互形态跟随 root 的可交互状态：selectable 或 checkable 任一开启即为 option。
const optionLike = computed(() => context.selectable || context.checkable)
const interactive = computed(() => optionLike.value && navSnapshot.value.enabled)
const active = computed(
  () => interactive.value && navSnapshot.value.activeValue === props.value,
)
const itemId = computed(() => `${context.listId}-${String(props.value)}`)

provideListItemContext({
  get value() {
    return props.value
  },
  get disabled() {
    return itemDisabled.value
  },
  get selected() {
    return selected.value
  },
})

function select() {
  if (interactive.value) context.nav.setActiveValue(props.value, 'pointer')
  context.selectItem(props.value)
  emit('select', props.value)
}

function handleClick(event: MouseEvent) {
  if (!optionLike.value) return
  if (event.defaultPrevented || itemDisabled.value) return
  select()
}

function handlePointerMove() {
  if (!optionLike.value) return
  if (interactive.value && !itemDisabled.value) {
    context.nav.setActiveValue(props.value, 'pointer')
  }
}

function handlePointerLeave() {
  if (!optionLike.value) return
  // 指针离开条目时清除导航高亮，否则 data-active 灰底会一直粘在最后悬停的条目上。
  if (interactive.value && !itemDisabled.value) {
    context.nav.setActiveValue(undefined, 'pointer')
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (!optionLike.value) return
  if (event.defaultPrevented || itemDisabled.value) return
  if (navSnapshot.value.enabled) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  select()
}
</script>

<template>
  <div
    v-bind="attrs"
    :id="interactive ? itemId : (attrs.id as string | undefined)"
    :role="optionLike ? 'option' : 'listitem'"
    :tabindex="navSnapshot.enabled ? -1 : optionLike && !itemDisabled ? 0 : undefined"
    :aria-selected="optionLike ? selected : undefined"
    :aria-disabled="optionLike ? (itemDisabled || undefined) : undefined"
    :aria-posinset="interactive ? props.posinset : undefined"
    :aria-setsize="interactive ? props.setsize : undefined"
    data-slot="listbox-item"
    :data-checkable="context.checkable ? 'true' : undefined"
    :data-selected="selected ? 'true' : 'false'"
    :data-disabled="itemDisabled ? 'true' : undefined"
    :data-active="active ? 'true' : undefined"
    :class="cn(listboxItemClassName(), attrs.class as string | undefined)"
    @click="handleClick"
    @pointermove="handlePointerMove"
    @pointerleave="handlePointerLeave"
    @keydown="handleKeydown"
  >
    <slot />
  </div>
</template>
