<script setup lang="ts">
import { withDefaults } from 'vue'
import {
  useTableColumnVirtual,
  type UseTableColumnVirtualOptions,
} from './helpers/table-column-virtual'

defineOptions({ name: 'TableColumnVirtualizer' })

// Boolean prop 缺席会被 Vue 编译成 false，必须用 withDefaults 显式还原「默认开启」。
const props = withDefaults(defineProps<UseTableColumnVirtualOptions>(), { enabled: true })
const columnWindow = useTableColumnVirtual(() => props)
</script>

<template>
  <slot :column-window="columnWindow" />
</template>
