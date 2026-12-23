import type { ReactNode } from 'react'

export type { TablePerson, ManagedPerson } from './_table-data-core'
export { people, managedPeople } from './_table-data-core'
export { filterData, filterDepartments, filterStatuses, type DndPerson, groupDndData, groupingData, paginationData, rowNumberData, type SelectionPerson, selectionData, remoteData, stickyData, summaryData, virtualRowCount, virtualData } from './_table-data-people'
export { type GroupedPerson, groupedPinData, type PinnedColumnPerson, pinnedColumnData } from './_table-data-pinning'
export { type PinnedRowPerson, rowPinData } from './_table-data-records'
export { type Ticket, ticketData, type ScrollToRow, scrollToDates, scrollToData, type ScrollRow, scrollData } from './_table-data-scroll'
export { type TreePerson, expandTreeData, type GroupPerson, nestedData, type DndRow, rowDndData, rowDndTopIds, rowDndBottomIds, type Team, treeTableData } from './_table-data-hierarchy'


export function ExampleFrame({ children }: { children: ReactNode }) {
  return <div className="w-full min-w-0">{children}</div>
}

export { RenderTable } from './_table-render'
