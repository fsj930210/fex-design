<script setup lang="ts">
import {
  listboxRootClassName,
  type ListboxRootStyleProps,
} from '@fex-design/components-styles/listbox'
import { createListboxController } from '@fex-design/core/selection/create-listbox-controller'
import type {
  ListboxChangeMeta,
  ListboxOrientation,
} from '@fex-design/core/selection/listbox-types'
import type { SelectionValue } from '@fex-design/core/selection/types'
import { cn } from '@fex-design/utils'
import { computed, provide, useAttrs, useId } from 'vue'
import { useCoreStore } from '@fex-design/vue/composables/use-core-store'
import { listboxContextKey } from './context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    value?: SelectionValue | readonly SelectionValue[] | undefined
    defaultValue?: SelectionValue | readonly SelectionValue[] | undefined
    multiple?: boolean | undefined
    /** 是否可选中（"选中"交互：点击/键盘选中）；与 checkable 相互独立、互不隐含。默认 false。 */
    selectable?: boolean | undefined
    /** 勾选模式（"勾选"交互：checkbox 切换、隐含多选、内置全选行）；独立于 selectable，无需同时传 selectable。默认 false。 */
    checkable?: boolean | undefined
    disabled?: boolean | undefined
    orientation?: ListboxOrientation | undefined
    variant?: ListboxRootStyleProps['variant'] | undefined
  }>(),
  {
    multiple: false,
    checkable: false,
    disabled: false,
    orientation: 'vertical',
  },
)

const emit = defineEmits<{
  change: [value: SelectionValue | SelectionValue[] | undefined, meta: ListboxChangeMeta]
}>()

const attrs = useAttrs()
const generatedId = useId()
const listId = computed(() => (attrs.id as string | undefined) ?? `listbox-${generatedId}`)

const controller = createListboxController({
  get value() {
    return props.value
  },
  get defaultValue() {
    return props.defaultValue
  },
  get multiple() {
    return props.multiple
  },
  get selectable() {
    return props.selectable
  },
  get checkable() {
    return props.checkable
  },
  get disabled() {
    return props.disabled
  },
  onChange(value, meta) {
    emit('change', value, meta)
  },
})

const snapshot = useCoreStore(controller)
const navSnapshot = useCoreStore(controller.nav)

// check 与 select 相互独立：selectable 开启选中交互，checkable 开启勾选交互，
// 两者任一开启列表即进入可交互形态（role=listbox、键盘导航），都未开启时是纯展示列表。
const selectable = computed(() => props.selectable === true)
const interactive = computed(() => selectable.value || props.checkable === true)

provide(listboxContextKey, {
  get orientation() {
    return props.orientation
  },
  get disabled() {
    return props.disabled
  },
  get selectable() {
    return selectable.value
  },
  get checkable() {
    return props.checkable
  },
  getSnapshot: () => snapshot.value,
  selectItem: controller.selectItem,
  nav: controller.nav,
  getNavSnapshot: () => navSnapshot.value,
  bulk: controller.bulk,
  getBulkSnapshot: () => controller.bulk.getSnapshot(),
  get listId() {
    return listId.value
  },
})

const activeId = computed(() =>
  interactive.value &&
  navSnapshot.value.enabled &&
  navSnapshot.value.activeValue !== undefined
    ? `${listId.value}-${navSnapshot.value.activeValue}`
    : undefined,
)

function handleKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !navSnapshot.value.enabled) return
  if (props.checkable && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
    event.preventDefault()
    controller.bulk.toggleAll()
    return
  }
  const horizontal = props.orientation === 'horizontal'
  switch (event.key) {
    case 'ArrowDown':
      if (horizontal) return
      event.preventDefault()
      controller.nav.moveActive(1)
      break
    case 'ArrowUp':
      if (horizontal) return
      event.preventDefault()
      controller.nav.moveActive(-1)
      break
    case 'ArrowRight':
      if (!horizontal) return
      event.preventDefault()
      controller.nav.moveActive(1)
      break
    case 'ArrowLeft':
      if (!horizontal) return
      event.preventDefault()
      controller.nav.moveActive(-1)
      break
    case 'Home':
      event.preventDefault()
      controller.nav.moveActiveTo('first')
      break
    case 'End':
      event.preventDefault()
      controller.nav.moveActiveTo('last')
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      controller.nav.selectActive()
      break
  }
}
</script>

<template>
  <div
    v-bind="attrs"
    :id="listId"
    :role="interactive ? 'listbox' : 'list'"
    :tabindex="interactive ? (navSnapshot.enabled ? 0 : (attrs.tabindex as number | undefined)) : undefined"
    :aria-activedescendant="activeId"
    :aria-multiselectable="interactive && snapshot.multiple ? true : undefined"
    :aria-orientation="interactive ? props.orientation : undefined"
    :data-orientation="props.orientation"
    data-slot="listbox"
    :data-checkable="props.checkable ? 'true' : undefined"
    :class="cn(listboxRootClassName({ variant: props.variant }), attrs.class as string | undefined)"
    @keydown="interactive ? handleKeydown($event) : undefined"
  >
    <slot />
  </div>
</template>
