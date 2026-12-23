import {
  PaginationRoot,
  PaginationContent,
  PaginationPageButton,
  PaginationNavigationButton,
  PaginationEllipsis,
} from '@fex-design/react/primitive/pagination'

export default function PaginationJumpPagesExample() {
  return (
    <div className="grid w-full gap-space-lg">
      <PaginationRoot total={500} defaultPage={10}>
        {(snapshot) => (
          <PaginationContent>
            <PaginationNavigationButton direction="prev" />
            {snapshot.pages.map((item) =>
              item.type === 'page' ? (
                <PaginationPageButton key={item.key} page={item.page} />
              ) : (
                <PaginationEllipsis key={item.key} direction={item.direction} />
              ),
            )}
            <PaginationNavigationButton direction="next" />
          </PaginationContent>
        )}
      </PaginationRoot>
    </div>
  )
}
