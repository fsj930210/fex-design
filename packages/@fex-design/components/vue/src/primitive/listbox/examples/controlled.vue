<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@fex-design/vue/primitive/button'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'
import {
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
  ListboxList,
  ListboxRoot,
  type ListboxChangeMeta,
} from '@fex-design/vue/primitive/listbox'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
]

const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })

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
      <ListboxRoot selectable :value="value" @change="handleChange">
        <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxRoot>
    </section>
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">非受控：默认选中 Solid</p>
      <ListboxRoot selectable default-value="solid">
        <ListboxItem v-for="option in options" :key="option.value" :value="option.value">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxRoot>
    </section>
    <section class="grid gap-2">
      <div class="flex flex-wrap gap-2">
        <Button @click="checked = ['react', 'vue', 'solid']">全选</Button>
        <Button @click="checked = []">清空</Button>
      </div>
      <p class="text-sm text-muted-foreground">
        受控勾选：{{ checked.length ? checked.join('、') : '无' }}
      </p>
      <ListboxRoot checkable :value="checked" @change="handleCheckChange">
        <ListboxList :groups="groups">
          <template #item="{ option }">
            <ListboxItemIndicator />
            <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
          </template>
        </ListboxList>
      </ListboxRoot>
    </section>
  </div>
</template>
