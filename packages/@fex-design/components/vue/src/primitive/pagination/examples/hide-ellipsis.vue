<script setup lang="ts">
import {
  PaginationRoot,
  PaginationContent,
  PaginationPageButton,
  PaginationNavigationButton,
  PaginationEllipsis,
} from '@fex-design/vue/primitive/pagination'
</script>
<template>
  <div class="grid w-full gap-space-lg">
    <PaginationRoot
      :total="500"
      :default-page="10"
      :show-ellipsis="false"
      :sibling-count="1"
      v-slot="{ snapshot }"
    >
      <PaginationContent>
        <PaginationNavigationButton direction="prev" />
        <template v-for="item in snapshot.pages" :key="item.key">
          <PaginationPageButton v-if="item.type === 'page'" :page="item.page" />
          <PaginationEllipsis v-else :direction="item.direction" />
        </template>
        <PaginationNavigationButton direction="next" />
      </PaginationContent>
    </PaginationRoot>
  </div>
</template>
