import { Pagination } from '@fex-design/solid/ui/pagination'
export default function PaginationLayoutExample() {
  return (
    <div class="grid w-full gap-space-lg">
      <Pagination
        total={200}
        defaultPage={8}
        showTotal
        showSizeChanger
        showQuickJumper
        class="w-full"
      />
      <Pagination
        total={200}
        defaultPage={8}
        showTotal
        showSizeChanger
        showQuickJumper
        class="w-full [&>[data-slot=pagination-total]]:me-auto"
      />
    </div>
  )
}
