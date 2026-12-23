<script setup lang="ts">
import { Listbox } from '@fex-design/vue/ui/listbox'

const items = [
  { value: 'unselected', label: '未选中', disabled: false },
  { value: 'selected', label: '已选中', disabled: false },
  { value: 'disabled', label: '禁用', disabled: true },
  { value: 'disabled-selected', label: '禁用且已选中', disabled: true },
]

const checkItems = [
  { value: 'unchecked', label: '未勾选' },
  { value: 'checked', label: '已勾选' },
  { value: 'disabled', label: '禁用', disabled: true },
  { value: 'disabled-checked', label: '禁用且已勾选', disabled: true },
]

const disabledOptions = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
]
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">选中状态（selectable）</p>
      <Listbox selectable :options="items" multiple :default-value="['selected', 'disabled-selected']" />
    </section>
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">勾选状态（checkable）</p>
      <Listbox checkable :options="checkItems" :default-value="['checked', 'disabled-checked']" :show-select-all="false" />
    </section>
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">整体禁用</p>
      <Listbox selectable :options="disabledOptions" disabled default-value="react" />
    </section>
  </div>
</template>
