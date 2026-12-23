import { Pagination } from '@fex-design/react/ui/pagination'

export default function PaginationHideEllipsisExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination total={500} defaultPage={10} showEllipsis={false} siblingCount={1} />
    </div>
  )
}
