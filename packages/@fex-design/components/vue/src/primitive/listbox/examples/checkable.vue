<script setup lang="ts">
import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
  ListboxItemIndicator,
} from '@fex-design/vue/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'solid', label: 'Solid' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'angular', label: 'Angular' },
  { value: 'qwik', label: 'Qwik' },
  { value: 'preact', label: 'Preact' },
  { value: 'lit', label: 'Lit' },
]
const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <ListboxRoot checkable :default-value="['react', 'vue']">
      <ListboxList :groups="groups">
        <template #item="{ option }">
          <ListboxItemIndicator />
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
        </template>
      </ListboxList>
    </ListboxRoot>
  </div>
</template>
