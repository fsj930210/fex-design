import {
  tableFeatures,
  rowSortingFeature,
  columnFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowExpandingFeature,
  columnGroupingFeature,
  rowAggregationFeature,
  aggregationFns,
  columnOrderingFeature,
  columnPinningFeature,
  rowPinningFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  cellSpanningFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  cellSelectionFeature,
  createSortedRowModel,
  createFilteredRowModel,
  createPaginatedRowModel,
  createGroupedRowModel,
  createExpandedRowModel,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFacetedMinMaxValues,
  sortFn_alphanumeric,
  sortFn_text,
  filterFn_includesString,
  filterFn_equalsString,
  filterFn_arrIncludes,
  filterFn_greaterThanOrEqualTo,
} from '@tanstack/table-core'

/**
 * 默认能力集合：普通对象，形状即 tableFeatures() 的入参（官方 stockFeatures 同款形态）。
 * 导出普通对象而不是构建结果，用户才能解构增删后重新构建；内部默认与导出集合是同一份对象。
 */
export const defaultFeatureSet = {
  rowSortingFeature,
  columnFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowExpandingFeature,
  columnGroupingFeature,
  rowAggregationFeature,
  columnOrderingFeature,
  columnPinningFeature,
  rowPinningFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  cellSpanningFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  cellSelectionFeature,
  // 客户端 row models：manual* 默认 true 时由官方机制短路，组里改 false 即生效。
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  groupedRowModel: createGroupedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  facetedMinMaxValues: createFacetedMinMaxValues(),
  // 函数注册表按名注册；列上直接传函数无需注册。
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
    arrIncludes: filterFn_arrIncludes,
    greaterThanOrEqualTo: filterFn_greaterThanOrEqualTo,
  },
  // 聚合函数注册表按名注册（sum / mean / min / max 等），列上 `aggregationFn: 'mean'` 才能按名解析。
  aggregationFns,
}

/** 内部默认 features：单一事实源，与导出的 defaultFeatureSet 是同一份对象。 */
export const defaultTableFeatures = tableFeatures(defaultFeatureSet)
