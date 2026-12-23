<script setup lang="ts">
import { Pagination } from '@fex-design/vue/ui/pagination'
</script>
<template>
  <div class="grid w-full gap-space-lg">
    <Pagination :total="500" :default-page="10" :show-ellipsis="false" :sibling-count="1" />
  </div>
</template>
