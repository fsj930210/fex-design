import { Pagination } from '@fex-design/react/ui/pagination'
export default function PaginationBasicExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination total={200} defaultPage={1} />
    </div>
  )
}
