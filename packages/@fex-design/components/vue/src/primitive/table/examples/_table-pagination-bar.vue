<script setup lang="ts">
import { paginationJumperGroupClassName, paginationTotalClassName } from '@fex-design/components-styles/pagination'
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationNavigationButton,
  PaginationPageButton,
  PaginationPageSizeSelect,
  PaginationQuickJumper,
  PaginationRoot,
} from '@fex-design/vue/primitive/pagination'

const props = defineProps<{
  total: number
  page: number
  pageSize: number
  pageSizeOptions?: readonly number[]
}>()

const emit = defineEmits<{ change: [value: { page: number; pageSize: number }] }>()


</script>

<template>
  <PaginationRoot
    :total="props.total"
    :page="props.page"
    :page-size="props.pageSize"
    @change="(value) => emit('change', value)"
  >
    <template #default="{ snapshot }">
      <span data-slot="pagination-total" :class="paginationTotalClassName">
        {{ snapshot.labels.total(snapshot.total) }}
      </span>
      <PaginationContent>
        <PaginationNavigationButton direction="prev" />
        <template v-for="item in snapshot.pages" :key="item.key">
          <PaginationPageButton v-if="item.type === 'page'" :page="item.page" />
          <PaginationEllipsis v-else />
        </template>
        <PaginationNavigationButton direction="next" />
      </PaginationContent>
      <PaginationPageSizeSelect :options="props.pageSizeOptions ?? [5, 10, 20]" />
      <div data-slot="pagination-jumper" :class="paginationJumperGroupClassName">
        <span>{{ snapshot.labels.jumpPrefix }}</span>
        <PaginationQuickJumper />
        <span>{{ snapshot.labels.jumpSuffix }}</span>
      </div>
    </template>
  </PaginationRoot>
</template>
