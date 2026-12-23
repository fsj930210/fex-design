<script setup lang="ts">
import type { TableDensity } from '@fex-design/core/table/density'
import { getTableDensityVariables } from '@fex-design/core/table/density'
import {
  tableBorderedClassName,
  tableClassName,
  tableContainerClassName,
  tableLoadingClassName,
  tableStripedClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { computed, shallowRef, useAttrs, type ComponentPublicInstance, type ClassValue, type StyleValue } from 'vue'
import {
  ScrollbarBar,
  ScrollbarCorner,
  ScrollbarRoot,
  ScrollbarThumb,
  ScrollbarTrack,
  ScrollbarViewport,
} from '../scrollbar'
import { Spinner, SpinnerText } from '../spinner'
import { RenderValue } from './helpers/render-value'
import { provideTableScrollContext } from './helpers/table-scroll-context'
import { tableHeaderHeightProperty, useTableHeaderOffset } from './helpers/use-table-header-offset'
import type {
  TableLoadingProps,
  TableRootHandle,
  TableScrollOptions,
  TableStickyOptions,
} from './table-elements.types'

defineOptions({ name: 'TableRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    loading?: boolean | TableLoadingProps | undefined
    containerClassName?: string | undefined
    containerStyle?: StyleValue | undefined
    scroll?: TableScrollOptions | undefined
    sticky?: boolean | TableStickyOptions | undefined
    density?: TableDensity | undefined
    hoverable?: boolean | undefined
    onScroll?: ((position: { top: number; left: number; max: number }) => void) | undefined
    border?: boolean | undefined
    striped?: boolean | undefined
  }>(),
  { loading: false, sticky: false, hoverable: true, border: false, striped: false },
)

const attrs = useAttrs()
const scrollRoot = shallowRef<HTMLElement | null>(null)
const viewportElement = shallowRef<HTMLDivElement | null>(null)

const loadingProps = computed(() =>
  typeof props.loading === 'object' && props.loading !== null ? props.loading : undefined,
)
const isLoading = computed(() =>
  typeof props.loading === 'object' && props.loading !== null
    ? props.loading.spinning !== false
    : Boolean(props.loading),
)
const stickyOptions = computed(() =>
  typeof props.sticky === 'object' && props.sticky !== null ? props.sticky : undefined,
)
const isSticky = computed(() => Boolean(props.sticky))
const minWidth = computed(() =>
  props.scroll?.x === true ? undefined : toCssSize(props.scroll?.x),
)
const maxHeight = computed(() => toCssSize(props.scroll?.y))

function toCssSize(value: number | string | undefined): string | undefined {
  return typeof value === 'number' ? `${value}px` : value
}

function setRootElement(element: Element | ComponentPublicInstance | null) {
  scrollRoot.value = element instanceof HTMLElement ? element : null
}

// ScrollbarRoot 通过 defineExpose 暴露内部根元素；模板 ref 拿到的是组件实例。
function setScrollbarRoot(instance: unknown) {
  const exposed = instance as { element?: HTMLElement | null; $el?: unknown } | null
  if (!exposed) {
    scrollRoot.value = null
    return
  }
  const element = exposed.element ?? exposed.$el
  scrollRoot.value = element instanceof HTMLElement ? element : null
}

function setViewportInstance(instance: unknown) {
  const exposed = instance as { element?: HTMLDivElement | null } | null
  viewportElement.value = exposed?.element instanceof HTMLDivElement ? exposed.element : null
}

provideTableScrollContext(() => viewportElement.value)
useTableHeaderOffset(() => scrollRoot.value)

defineExpose<TableRootHandle>({
  scrollTo: (options) => viewportElement.value?.scrollTo(options),
})

const variables = computed<Record<string, string>>(() => {
  const values: Record<string, string> = {}
  for (const [name, value] of getTableDensityVariables(props.density, {
    rowHeight: '--table-row-height',
    cellPaddingX: '--table-cell-padding-x',
    cellPaddingY: '--table-cell-padding-y',
  })) {
    values[name] = value
  }
  if (isSticky.value) {
    values['--table-sticky-offset'] = toCssSize(stickyOptions.value?.offsetHeader) ?? '0px'
    values['--table-sticky-scroll-offset'] = toCssSize(stickyOptions.value?.offsetScroll) ?? '0px'
  }
  // 行 hover 走变量而不是删 class：删掉后 `data-[state=selected]` / `has-aria-expanded` 的
  // 优先级关系会变，选中行可能反而失去底色。这里只把 hover 色置空，其他状态原样保留。
  if (!props.hoverable) values['--table-row-hover-background'] = 'transparent'
  return values
})

const containerClasses = computed(() =>
  cn(
    tableContainerClassName,
    props.border && tableBorderedClassName,
    props.striped && tableStripedClassName,
    isSticky.value ? 'overflow-visible' : 'overflow-hidden',
    props.containerClassName,
  ),
)
const tableClasses = computed(() => cn(tableClassName, attrs.class as ClassValue))
const tableStyle = computed<StyleValue>(() => [
  minWidth.value === undefined ? undefined : { minWidth: minWidth.value },
  attrs.style as StyleValue,
])
const loadingClasses = computed(() =>
  cn(tableLoadingClassName, loadingProps.value?.className),
)
const viewportClasses = computed(() =>
  cn('h-auto w-full', isLoading.value && 'min-h-24'),
)

function restAttrs(): Record<string, unknown> {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
}

function handleViewportScroll(event: Event) {
  if (!props.onScroll) return
  const target = event.currentTarget as HTMLDivElement | null
  if (!target) return
  props.onScroll({
    top: target.scrollTop,
    left: target.scrollLeft,
    max: Math.max(0, target.scrollHeight - target.clientHeight),
  })
}
</script>

<template>
  <div
    v-if="isSticky"
    :ref="setRootElement"
    data-slot="table-container"
    :aria-busy="isLoading || undefined"
    :class="containerClasses"
    :style="[variables, props.containerStyle]"
  >
    <table
      v-bind="restAttrs()"
      data-slot="table"
      :class="tableClasses"
      :aria-busy="isLoading || undefined"
      :style="tableStyle"
    >
      <slot />
    </table>
    <div
      v-if="isLoading"
      data-slot="table-loading"
      aria-live="polite"
      :class="loadingClasses"
      :style="[{ top: `var(${tableHeaderHeightProperty}, 0px)` }, loadingProps?.style]"
    >
      <RenderValue v-if="loadingProps?.content != null" :value="loadingProps.content" />
      <template v-else>
        <Spinner size="sm" />
        <SpinnerText>
          <RenderValue :value="loadingProps?.label ?? 'Loading…'" />
        </SpinnerText>
      </template>
    </div>
  </div>
  <div
    v-else
    data-slot="table-container"
    :aria-busy="isLoading || undefined"
    :class="containerClasses"
    :style="[variables, props.containerStyle]"
  >
    <ScrollbarRoot :ref="setScrollbarRoot" class="w-full" auto-hide="never">
      <ScrollbarViewport
        :ref="setViewportInstance"
        :overflow="{ x: 'auto', y: 'auto' }"
        :class="viewportClasses"
        :style="maxHeight === undefined ? undefined : { maxHeight }"
        @scroll="handleViewportScroll"
      >
        <table
          v-bind="restAttrs()"
          data-slot="table"
          :class="tableClasses"
          :aria-busy="isLoading || undefined"
          :style="tableStyle"
        >
          <slot />
        </table>
      </ScrollbarViewport>
      <!-- Sticky header and pinned cells sit at z-30/z-20, so the bars have to clear them or the
          thumb gets clipped into fragments wherever a sticky layer overlaps it. -->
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
      <ScrollbarCorner class="z-40" />
      <div
        v-if="isLoading"
        data-slot="table-loading"
        aria-live="polite"
        :class="loadingClasses"
        :style="[{ top: `var(${tableHeaderHeightProperty}, 0px)` }, loadingProps?.style]"
      >
        <RenderValue v-if="loadingProps?.content != null" :value="loadingProps.content" />
        <template v-else>
          <Spinner size="sm" />
          <SpinnerText>
            <RenderValue :value="loadingProps?.label ?? 'Loading…'" />
          </SpinnerText>
        </template>
      </div>
    </ScrollbarRoot>
  </div>
</template>
