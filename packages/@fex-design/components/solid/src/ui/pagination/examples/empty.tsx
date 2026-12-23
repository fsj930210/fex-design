import { Pagination } from '@fex-design/solid/ui/pagination'
export default function PaginationEmptyExample() {
  return (
    <div class="grid w-full gap-space-lg">
      <Pagination total={0} defaultPage={1} showTotal showSizeChanger showQuickJumper />
      <Pagination total={0} defaultPage={1} showTotal showSizeChanger showQuickJumper simple />
    </div>
  )
}
