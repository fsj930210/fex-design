<script setup lang="ts">
import PrimitiveBadge from '@fex-design/vue/primitive/badge/badge.vue'
import PrimitiveBadgeContainer from '@fex-design/vue/primitive/badge/badge-container.vue'
import PrimitiveBadgeContent from '@fex-design/vue/primitive/badge/badge-content.vue'
import PrimitiveBadgeDot from '@fex-design/vue/primitive/badge/badge-dot.vue'
import {
  getBadgeOffsetTransform,
  type BadgeAttachmentOptions,
  type BadgeClassNames,
  type BadgeOptions,
  type BadgeStyles,
} from '@fex-design/core'
import { computed, type StyleValue } from 'vue'
defineOptions({ name: 'Badge', inheritAttrs: false })
const props = withDefaults(
  defineProps<
    BadgeOptions &
      BadgeAttachmentOptions & {
        dot?: boolean
        size?: 'sm' | 'md' | 'lg'
        class?: string
        classNames?: BadgeClassNames
        styles?: BadgeStyles<StyleValue>
      }
  >(),
  { dot: false, showZero: false },
)
const indicatorStyle = computed(() => ({
  translate: props.offset ? 'none' : undefined,
  transform: getBadgeOffsetTransform(props.offset),
}))
const indicatorProps = computed(() => ({
  ...(props.color !== undefined ? { color: props.color } : {}),
  ...(props.size !== undefined ? { size: props.size } : {}),
  ...(props.count !== undefined ? { count: props.count } : {}),
  ...(props.showZero ? { showZero: true } : {}),
  ...(props.overflowCount !== undefined ? { overflowCount: props.overflowCount } : {}),
  style: indicatorStyle.value,
}))
const dotProps = computed(() => ({
  ...(props.color !== undefined ? { color: props.color } : {}),
  ...(props.size !== undefined ? { size: props.size } : {}),
  style: indicatorStyle.value,
}))
</script>
<template>
  <PrimitiveBadge
    v-if="!props.dot && props.count === undefined"
    v-bind="{ ...$attrs, ...indicatorProps }"
    :class="[props.class, props.classNames?.root]"
    :style="props.styles?.root"
    ><slot
  /></PrimitiveBadge>
  <PrimitiveBadgeContainer
    v-else-if="$slots.default"
    v-bind="$attrs"
    :class="[props.class, props.classNames?.root]"
    :style="props.styles?.root"
  >
    <PrimitiveBadgeContent
      :class="props.classNames?.content"
      :style="props.styles?.content"
      ><slot
    /></PrimitiveBadgeContent>
    <PrimitiveBadgeDot
      v-if="props.dot"
      v-bind="dotProps"
      :class="props.classNames?.indicator"
      :style="[indicatorStyle, props.styles?.indicator]"
    />
    <PrimitiveBadge
      v-else
      v-bind="indicatorProps"
      :class="props.classNames?.indicator"
      :style="[indicatorStyle, props.styles?.indicator]"
    />
  </PrimitiveBadgeContainer>
  <PrimitiveBadgeDot
    v-else-if="props.dot"
    v-bind="{ ...$attrs, ...dotProps }"
    :class="[props.class, props.classNames?.indicator]"
    :style="[$attrs.style, indicatorStyle, props.styles?.indicator]"
  />
  <PrimitiveBadge
    v-else
    v-bind="{ ...$attrs, ...indicatorProps }"
    :class="[props.class, props.classNames?.indicator]"
    :style="[indicatorStyle, props.styles?.indicator]"
  />
</template>
