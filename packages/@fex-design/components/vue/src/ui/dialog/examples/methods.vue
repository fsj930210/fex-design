<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { Dialog, type DialogRequestHandle } from '@fex-design/vue/ui/dialog'
import { Button } from '@fex-design/vue/ui/button'
import { createMethodContent } from './methods-parts'
type Mode = 'update' | 'destroy' | 'destroyAll'
const feedback = ref('请选择一个操作')
const active = new Set<DialogRequestHandle>()
onBeforeUnmount(() => {
  for (const handle of active) handle.destroy()
})
function show(mode: Mode) {
  for (const handle of active) handle.destroy()
  active.clear()
  const count = mode === 'destroyAll' ? 2 : 1
  for (let index = 0; index < count; index++) {
    let handle!: DialogRequestHandle
    // 内容渲染函数放在 TSX：handle 在实例创建后赋值，用惰性读取避免闭包拿到 undefined。
    const content = createMethodContent(mode, () => handle)
    handle = Dialog.confirm({ title: '实例 ' + (index + 1), content })
    active.add(handle)
    void handle.result.then(() => {
      active.delete(handle)
      feedback.value = '剩余弹窗：' + active.size
    })
  }
  feedback.value = '已打开 ' + count + ' 个弹窗'
}
</script>
<template>
  <div class="flex flex-wrap justify-center gap-2">
    <Button @click="show('update')">演示 update</Button
    ><Button @click="show('destroy')">演示 destroy</Button
    ><Button @click="show('destroyAll')">演示 destroyAll（两个弹窗）</Button>
  </div>
  <p role="status">{{ feedback }}</p>
</template>
