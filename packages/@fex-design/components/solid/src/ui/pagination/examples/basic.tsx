import { Pagination } from '@fex-design/solid/ui/pagination'
export default function PaginationBasicExample() {
  return (
    <div class="grid w-full gap-space-lg">
      <Pagination total={200} defaultPage={1} />
    </div>
  )
}
