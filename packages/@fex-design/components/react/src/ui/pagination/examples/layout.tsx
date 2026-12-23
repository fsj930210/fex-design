import { Pagination } from '@fex-design/react/ui/pagination'
export default function PaginationLayoutExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination
        total={200}
        defaultPage={8}
        showTotal
        showSizeChanger
        showQuickJumper
        className="w-full"
      />
      <Pagination
        total={200}
        defaultPage={8}
        showTotal
        showSizeChanger
        showQuickJumper
        className="w-full [&>[data-slot=pagination-total]]:me-auto"
      />
    </div>
  )
}
