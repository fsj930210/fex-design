<script setup lang="ts">
import { cn } from '@fex-design/utils'
import { computed, useAttrs, type ClassValue, type StyleValue } from 'vue'
import {
  ScrollbarBar,
  ScrollbarRoot,
  ScrollbarThumb,
  ScrollbarTrack,
  ScrollbarViewport,
} from '../scrollbar'
import { provideTableScrollContext } from './helpers/table-scroll-context'
import { tableHeaderHeightProperty, useTableHeaderOffset } from './helpers/use-table-header-offset'
import { shallowRef } from 'vue'

defineOptions({ name: 'TableViewport', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    height?: string | number
    overflowX?: 'auto' | 'hidden'
    overflowY?: 'auto' | 'hidden'
  }>(),
  { overflowX: 'auto', overflowY: 'auto' },
)

const attrs = useAttrs()
const rootElement = shallowRef<HTMLElement | null>(null)
const viewportElement = shallowRef<HTMLDivElement | null>(null)

function setRootInstance(instance: unknown) {
  const exposed = instance as { element?: HTMLElement | null; $el?: unknown } | null
  if (!exposed) {
    rootElement.value = null
    return
  }
  const element = exposed.element ?? exposed.$el
  rootElement.value = element instanceof HTMLElement ? element : null
}

function setViewportInstance(instance: unknown) {
  const exposed = instance as { element?: HTMLDivElement | null } | null
  viewportElement.value = exposed?.element instanceof HTMLDivElement ? exposed.element : null
}

provideTableScrollContext(() => viewportElement.value)
useTableHeaderOffset(() => rootElement.value)

const rootClass = computed(() => cn('relative', attrs.class as ClassValue))
const rootStyle = computed<StyleValue>(() => [
  attrs.style as StyleValue,
  props.height === undefined ? undefined : { height: props.height },
])

function restAttrs(): Record<string, unknown> {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
}
</script>

<template>
  <ScrollbarRoot
    v-bind="restAttrs()"
    :ref="setRootInstance"
    data-slot="table-viewport"
    :overflow="{ x: props.overflowX, y: props.overflowY }"
    :class="rootClass"
    :style="rootStyle"
  >
    <ScrollbarViewport :ref="setViewportInstance" class="h-full w-full">
      <slot />
    </ScrollbarViewport>
    <!-- Bars must clear the sticky header (z-30) and pinned cells (z-20), and the vertical bar
        starts below the header instead of riding over its labels. -->
    <ScrollbarBar axis="x" class="z-40">
      <ScrollbarTrack axis="x">
        <ScrollbarThumb axis="x" />
      </ScrollbarTrack>
    </ScrollbarBar>
    <ScrollbarBar
      axis="y"
      class="z-40"
      :style="{ top: `var(${tableHeaderHeightProperty}, 0px)` }"
    >
      <ScrollbarTrack axis="y">
        <ScrollbarThumb axis="y" />
      </ScrollbarTrack>
    </ScrollbarBar>
  </ScrollbarRoot>
</template>
