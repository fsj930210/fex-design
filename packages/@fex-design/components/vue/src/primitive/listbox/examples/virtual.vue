<script setup lang="ts">
import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
} from '@fex-design/vue/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const options = Array.from({ length: 1000 }, (_, index) => ({
  value: index,
  label: `项目 ${index + 1}`,
}))
const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })
</script>

<template>
  <div class="grid w-full max-w-md gap-3">
    <ListboxRoot>
      <ListboxList :groups="groups" :virtual="{ itemHeight: 32, overscan: 4 }">
        <template #item="{ option }">
          <ListboxItemLabel>{{ option.label }}</ListboxItemLabel>
        </template>
      </ListboxList>
    </ListboxRoot>
  </div>
</template>
