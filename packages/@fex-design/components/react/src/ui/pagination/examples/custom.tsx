import { Pagination } from '@fex-design/react/ui/pagination'
export default function PaginationCustomExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <Pagination
        total={200}
        defaultPage={8}
        showSizeChanger
        showQuickJumper
        showTotal={(snapshot) => `${snapshot.range[0]}–${snapshot.range[1]} / ${snapshot.total}`}
        pageRender={(page, current) => (current ? '[' + page + ']' : page)}
        previous="上一页"
        next="下一页"
        ellipsis="…"
      />
    </div>
  )
}
