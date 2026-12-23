<script setup lang="ts">
import { ref } from 'vue'
import { Dialog } from '@fex-design/vue/ui/dialog'
import { Button } from '@fex-design/vue/ui/button'
import { ConfirmContent, ConfirmTitle } from './confirm-parts'
const result = ref('尚未操作')
async function show() {
  const handle = Dialog.confirm({ title: ConfirmTitle, content: ConfirmContent })
  result.value = (await handle.result) ? '已确认' : '已取消'
}
</script>
<template>
  <Button @click="show">打开确认弹窗</Button>
  <p role="status">{{ result }}</p>
</template>
