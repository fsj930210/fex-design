<script setup lang="ts">
import { dialogMessageClassName } from '@fex-design/components-styles/dialog'
import { shallowRef, onBeforeUnmount, type FunctionalComponent } from 'vue'
import type { DialogRequestInstance } from '@fex-design/core/dialog/create-dialog-request-host'
import type { DialogStaticButtonProps, DialogStaticContent } from './dialog-static'
import { Button } from '../button'
import DialogRoot from './dialog-root.vue'
import DialogPortal from './dialog-portal.vue'
import DialogOverlay from './dialog-overlay.vue'
import DialogContent from './dialog-content.vue'
import DialogHeader from './dialog-header.vue'
import DialogTitle from './dialog-title.vue'
import DialogBody from './dialog-body.vue'
import DialogFooter from './dialog-footer.vue'
import DialogClose from './dialog-close.vue'

const { request } = defineProps<{
  request: DialogRequestInstance<{ content: DialogStaticContent; okBtnProps?: DialogStaticButtonProps }>
}>()

const RenderContent: FunctionalComponent<{ value: DialogStaticContent }> = ({ value }) =>
  typeof value === 'function' ? value() : value
const state = shallowRef(request.getSnapshot())
const unsubscribe = request.subscribe(() => {
  state.value = request.getSnapshot()
})
onBeforeUnmount(unsubscribe)
</script>

<template>
  <DialogRoot
    :open="state.open"
    :close-on-escape="false"
    :close-on-overlay-click="false"
    @open-change="
      (open) => {
        if (!open) request.cancel()
      }
    "
  >
    <DialogPortal>
      <DialogOverlay />
      <DialogContent :class="dialogMessageClassName">
        <DialogHeader>
          <DialogTitle>
            <RenderContent
              :value="
                state.options.title ?? (request.kind === 'alert' ? '提示' : '确认操作')
              "
            />
          </DialogTitle>
          <DialogClose
            v-if="
              (state.options.closable ?? request.kind === 'confirm') && !state.pending
            "
            class="pointer-events-auto"
          />
        </DialogHeader>
        <DialogBody><RenderContent :value="state.options.content" /></DialogBody>
        <DialogFooter>
          <Button
            v-if="request.kind === 'confirm'"
            v-bind="state.options.cancelBtnProps"
            type="button"
            :disabled="state.pending || state.options.cancelBtnProps?.disabled"
            @click="request.cancel()"
            >{{ state.options.cancelBtnProps?.content ?? '取消' }}</Button
          ><Button
            variant="solid"
            color="primary"
            v-bind="state.options.okBtnProps"
            type="button"
            :disabled="state.pending || state.options.okBtnProps?.disabled"
            @click="request.confirm()"
            >{{ state.options.okBtnProps?.content ?? '确定' }}</Button
          >
        </DialogFooter>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
