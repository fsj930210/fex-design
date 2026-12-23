import { Pagination } from '@fex-design/react/ui/pagination'
export default function PaginationSimpleExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination total={200} defaultPage={8} showTotal showSizeChanger showQuickJumper simple />
    </div>
  )
}
