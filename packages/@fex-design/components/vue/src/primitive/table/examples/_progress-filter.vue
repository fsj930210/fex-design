<script setup lang="ts">
import { Button } from '@fex-design/vue/primitive/button'
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from '@fex-design/vue/primitive/slider'
import { computed } from 'vue'

const props = defineProps<{
  value: unknown
  onChange: (value: unknown) => void
  close: () => void
}>()

const minimum = computed(() => (typeof props.value === 'number' ? props.value : 0))

function handleChange(next: number[]) {
  props.onChange(next[0])
}
</script>

<template>
  <div class="w-52 space-y-3 p-1 pb-2">
    <div class="flex items-center justify-between gap-3 px-1 text-xs">
      <span class="text-muted-foreground">Minimum progress</span>
      <span class="font-medium tabular-nums">{{ minimum }}%</span>
    </div>
    <SliderRoot
      class="px-2"
      :value="[minimum]"
      :min="0"
      :max="100"
      :step="5"
      @change="handleChange"
    >
      <SliderTrack><SliderRange /></SliderTrack>
      <SliderThumb :index="0" aria-label="Minimum progress" />
    </SliderRoot>
    <div class="flex gap-2">
      <Button
        v-if="props.value !== undefined"
        type="button"
        variant="text"
        size="sm"
        class="flex-1"
        @click="props.onChange(undefined)"
      >
        Reset
      </Button>
      <Button type="button" variant="outlined" size="sm" class="flex-1" @click="props.close">
        Done
      </Button>
    </div>
  </div>
</template>
