import { Pagination } from '@fex-design/react/ui/pagination'
export default function PaginationDirectionExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination total={200} defaultPage={8} dir="ltr" showTotal showSizeChanger showQuickJumper />
      <Pagination total={200} defaultPage={8} dir="rtl" showTotal showSizeChanger showQuickJumper />
    </div>
  )
}
