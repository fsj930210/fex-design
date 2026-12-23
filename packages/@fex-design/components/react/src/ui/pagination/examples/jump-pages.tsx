import { Pagination } from '@fex-design/react/ui/pagination'

export default function PaginationJumpPagesExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination total={500} defaultPage={10} />
    </div>
  )
}
