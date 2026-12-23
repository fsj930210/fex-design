<script setup lang="ts">
import { Pagination } from '@fex-design/vue/ui/pagination'
</script>
<template>
  <div class="grid w-full gap-space-lg">
    <Pagination
      :total="200"
      :default-page="8"
      :default-page-size="15"
      show-total
      show-size-changer
      show-quick-jumper
      :page-size-options="[5, 15, 30]"
    />
  </div>
</template>
