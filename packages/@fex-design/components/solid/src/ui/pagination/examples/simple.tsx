import { Pagination } from '@fex-design/solid/ui/pagination'
export default function PaginationSimpleExample() {
  return (
    <div class="grid w-full gap-space-lg">
      <Pagination total={200} defaultPage={8} showTotal showSizeChanger showQuickJumper simple />
    </div>
  )
}
