<script setup lang="ts">
import { Pagination } from '@fex-design/vue/ui/pagination'
</script>
<template>
  <div class="grid w-full gap-space-lg">
    <Pagination :total="0" :default-page="1" show-total show-size-changer show-quick-jumper />
    <Pagination
      :total="0"
      :default-page="1"
      show-total
      show-size-changer
      show-quick-jumper
      simple
    />
  </div>
</template>
