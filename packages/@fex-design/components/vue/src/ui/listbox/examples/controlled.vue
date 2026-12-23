<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@fex-design/vue/ui/button'
import { Listbox, type ListboxChangeMeta } from '@fex-design/vue/ui/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

const initialValue = 'react'
const value = ref<string | number | undefined>(initialValue)
const changedValues = ref<string[]>([])
const checked = ref<string[]>(['react'])

function handleCheckChange(
  next: string | number | (string | number)[] | undefined,
  _meta: ListboxChangeMeta,
) {
  checked.value = Array.isArray(next) ? next.map(String) : []
}

function handleChange(
  next: string | number | (string | number)[] | undefined,
  meta: ListboxChangeMeta,
) {
  value.value = next as string | number | undefined
  changedValues.value = meta.changedValues.map(String)
}

function reset() {
  value.value = initialValue
  changedValues.value = []
}
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <section class="grid gap-2">
      <div class="flex flex-wrap gap-2">
        <Button @click="value = 'react'">选择 React</Button>
        <Button @click="value = 'vue'">选择 Vue</Button>
        <Button @click="value = 'solid'">选择 Solid</Button>
        <Button @click="reset">重置</Button>
      </div>
      <p class="text-sm text-muted-foreground">
        当前值：{{ value === undefined ? '空' : value }}；本次变更：
        {{ changedValues.length ? changedValues.join('、') : '无' }}
      </p>
      <Listbox selectable :options="options" :value="value" @change="handleChange" />
    </section>
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">非受控：默认选中 Solid</p>
      <Listbox selectable :options="options" default-value="solid" />
    </section>
    <section class="grid gap-2">
      <div class="flex flex-wrap gap-2">
        <Button @click="checked = ['react', 'vue', 'solid']">全选</Button>
        <Button @click="checked = []">清空</Button>
      </div>
      <p class="text-sm text-muted-foreground">
        受控勾选：{{ checked.length ? checked.join('、') : '无' }}
      </p>
      <Listbox checkable :options="options" :value="checked" @change="handleCheckChange" />
    </section>
  </div>
</template>
