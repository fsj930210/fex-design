import { Pagination } from '@fex-design/solid/ui/pagination'
export default function PaginationDisabledExample() {
  return (
    <div class="grid w-full gap-space-lg">
      <Pagination total={200} defaultPage={8} disabled showTotal showSizeChanger showQuickJumper />
    </div>
  )
}
