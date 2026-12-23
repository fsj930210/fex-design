<script setup lang="ts">
import type { AlertClassNames, AlertOptions, AlertStyles } from '@fex-design/core/alert/types'
import { alertCloseClassName } from '@fex-design/components-styles/alert'
import { cn } from '@fex-design/utils'
import { computed, ref, type StyleValue, useAttrs } from 'vue'
import { CircleCheckIcon } from '@fex-design/vue/icons/circle-check'
import { XIcon } from '@fex-design/vue/icons/x'
import { CircleXIcon } from '@fex-design/vue/icons/circle-x'
import { InfoIcon } from '@fex-design/vue/icons/info'
import { TriangleAlertIcon } from '@fex-design/vue/icons/triangle-alert'
import PrimitiveAlert from '@fex-design/vue/primitive/alert/alert-root.vue'
import PrimitiveAlertIcon from '@fex-design/vue/primitive/alert/alert-icon.vue'
import PrimitiveAlertContent from '@fex-design/vue/primitive/alert/alert-content.vue'
import PrimitiveAlertTitle from '@fex-design/vue/primitive/alert/alert-title.vue'
import PrimitiveAlertDescription from '@fex-design/vue/primitive/alert/alert-description.vue'
import PrimitiveAlertAction from '@fex-design/vue/primitive/alert/alert-action.vue'

defineOptions({ name: 'Alert', inheritAttrs: false })
const props = withDefaults(
  defineProps<
    AlertOptions & {
      title?: string
      description?: string
      showIcon?: boolean
      closable?: boolean
      classNames?: AlertClassNames
      styles?: AlertStyles<StyleValue>
    }
  >(),
  { type: 'info', variant: 'filled', showIcon: false, closable: false },
)
const emit = defineEmits<{ close: [event: MouseEvent] }>()
const attrs = useAttrs()
const visible = ref(true)
const builtinIcon = computed(
  () =>
    ({ success: CircleCheckIcon, info: InfoIcon, warning: TriangleAlertIcon, error: CircleXIcon })[
      props.type
    ],
)
function close(event: MouseEvent) {
  emit('close', event)
  if (!event.defaultPrevented) visible.value = false
}
</script>

<template>
  <PrimitiveAlert
    v-if="visible"
    v-bind="attrs"
    :type="type"
    :variant="variant"
    :class="[attrs.class, classNames?.root]"
    :style="[attrs.style, styles?.root]"
  >
    <PrimitiveAlertIcon
      v-if="showIcon"
      aria-hidden="true"
      :class="classNames?.icon"
      :style="styles?.icon"
    >
      <slot name="icon"><component :is="builtinIcon" /></slot>
    </PrimitiveAlertIcon>
    <PrimitiveAlertContent :class="classNames?.content" :style="styles?.content">
      <PrimitiveAlertTitle
        v-if="title || $slots.title"
        :class="classNames?.title"
        :style="styles?.title"
      >
        <slot name="title">{{ title }}</slot>
      </PrimitiveAlertTitle>
      <PrimitiveAlertDescription
        v-if="description || $slots.default"
        :class="classNames?.description"
        :style="styles?.description"
      >
        <slot>{{ description }}</slot>
      </PrimitiveAlertDescription>
    </PrimitiveAlertContent>
    <PrimitiveAlertAction
      v-if="$slots.action"
      :class="classNames?.action"
      :style="styles?.action"
    >
      <slot name="action" />
    </PrimitiveAlertAction>
    <button
      v-if="closable"
      type="button"
      aria-label="Close alert"
      data-slot="alert-close"
      :class="cn(alertCloseClassName, classNames?.close)"
      :style="styles?.close"
      @click="close"
    >
      <slot name="closeIcon"><XIcon /></slot>
    </button>
  </PrimitiveAlert>
</template>
