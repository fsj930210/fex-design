import {
  PaginationRoot,
  PaginationContent,
  PaginationPageButton,
  PaginationNavigationButton,
  PaginationEllipsis,
} from '@fex-design/react/primitive/pagination'
export default function PaginationBasicExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <PaginationRoot total={200} defaultPage={1}>
        {(snapshot) => (
          <>
            <PaginationContent>
              <PaginationNavigationButton direction="prev" />
              {snapshot.pages.map((item) =>
                item.type === 'page' ? (
                  <PaginationPageButton key={item.key} page={item.page} />
                ) : (
                  <PaginationEllipsis key={item.key} />
                ),
              )}
              <PaginationNavigationButton direction="next" />
            </PaginationContent>
          </>
        )}
      </PaginationRoot>
    </div>
  )
}
