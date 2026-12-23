import { Pagination } from '@fex-design/react/ui/pagination'
export default function PaginationPageRangeExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination
        total={200}
        defaultPage={8}
        siblingCount={0}
        boundaryCount={0}
        showTotal
        showSizeChanger
        showQuickJumper
      />
      <Pagination
        total={200}
        defaultPage={8}
        siblingCount={2}
        boundaryCount={2}
        showTotal
        showSizeChanger
        showQuickJumper
      />
    </div>
  )
}
