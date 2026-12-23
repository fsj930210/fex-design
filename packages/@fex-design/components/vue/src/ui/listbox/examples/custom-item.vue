<script setup lang="ts">
import { Listbox } from '@fex-design/vue/ui/listbox'

interface Option {
  value: string
  label: string
  description: string
}

// 每段开启 selectable 并默认选中演示条目，另附一个对照条目：
// 自定义内容、自定义标记、选中态与移除标记的差异全部真实可见。
const contentOptions: Option[] = [
  { value: 'content', label: '自定义内容', description: 'labelRender 渲染标题 + 描述两行' },
  { value: 'plain', label: '对照条目', description: '同一 labelRender 作用于所有条目' },
]

const indicatorOptions: Option[] = [
  { value: 'indicator', label: '自定义标记', description: 'indicator 插槽用星形替换勾选图标' },
  { value: 'plain', label: '对照条目', description: '同样使用自定义标记' },
]

const noneOptions: Option[] = [
  { value: 'none', label: '移除标记', description: ':indicator="false"，选中只保留底色' },
  { value: 'plain', label: '对照条目', description: '同样没有标记' },
]
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">自定义内容</p>
      <Listbox selectable :options="contentOptions" default-value="content">
        <template #label="{ item }">
          <span class="block truncate">{{ item.label }}</span>
          <span class="block text-xs font-normal text-muted-foreground">{{ item.description }}</span>
        </template>
      </Listbox>
    </section>
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">自定义标记</p>
      <Listbox selectable :options="indicatorOptions" default-value="indicator">
        <template #label="{ item }">
          <span class="block truncate">{{ item.label }}</span>
          <span class="block text-xs font-normal text-muted-foreground">{{ item.description }}</span>
        </template>
        <template #indicator>
          <svg viewBox="0 0 24 24" class="fill-current">
            <path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z" />
          </svg>
        </template>
      </Listbox>
    </section>
    <section class="grid gap-2">
      <p class="text-sm text-muted-foreground">移除标记</p>
      <Listbox selectable :options="noneOptions" default-value="none" :indicator="false">
        <template #label="{ item }">
          <span class="block truncate">{{ item.label }}</span>
          <span class="block text-xs font-normal text-muted-foreground">{{ item.description }}</span>
        </template>
      </Listbox>
    </section>
  </div>
</template>
