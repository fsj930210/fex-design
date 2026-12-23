import { Pagination } from '@fex-design/solid/ui/pagination'
export default function PaginationJumpPagesExample() {
  return (
    <div class="grid w-full gap-space-lg">
      <Pagination total={500} defaultPage={10} />
    </div>
  )
}
