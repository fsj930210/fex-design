<script setup lang="ts">
import {
  paginationEllipsisClassName,
  paginationEllipsisJumpIconClassName,
  paginationEllipsisMoreClassName,
} from '@fex-design/components-styles/pagination'
import { usePaginationContext } from './context'
import { cn } from '@fex-design/utils'
import { MoreIcon } from '@fex-design/vue/icons/more'
import { ChevronsLeftIcon } from '@fex-design/vue/icons/chevrons-left'
import { ChevronsRightIcon } from '@fex-design/vue/icons/chevrons-right'

defineOptions({ name: 'PaginationEllipsis', inheritAttrs: false })
const props = defineProps<{ class?: string | undefined; direction?: 'prev' | 'next' | undefined }>()
const { size, snapshot, controller } = usePaginationContext()
const interactive = () => props.direction !== undefined && !snapshot.value.disabled
const jumpLabel = () =>
  props.direction === 'prev' ? snapshot.value.labels.jumpPrev : snapshot.value.labels.jumpNext
</script>

<template>
  <button
    v-if="interactive()"
    v-bind="$attrs"
    type="button"
    data-slot="pagination-ellipsis"
    :data-jump="direction"
    :aria-label="($attrs['aria-label'] as string) ?? jumpLabel()"
    :class="cn(paginationEllipsisClassName({ size, interactive: true }), props.class)"
    @click="controller.jumpPages(direction!)"
  >
    <span :class="paginationEllipsisMoreClassName"><slot><MoreIcon /></slot></span>
    <span :class="paginationEllipsisJumpIconClassName">
      <ChevronsLeftIcon v-if="direction === 'prev'" />
      <ChevronsRightIcon v-else />
    </span>
  </button>
  <span
    v-else
    v-bind="$attrs"
    aria-hidden="true"
    data-slot="pagination-ellipsis"
    :class="cn(paginationEllipsisClassName({ size }), props.class)"
  >
    <slot><MoreIcon /></slot>
  </span>
</template>
