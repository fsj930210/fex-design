/** Primitive 分页条：React primitive 分页示例里手工组合的那套部件，这里组装一次供示例复用。 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core'
import {
  paginationJumperGroupClassName,
  paginationTotalClassName,
} from '@fex-design/components-styles/pagination'
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationNavigationButton,
  PaginationPageButton,
  PaginationPageSizeSelect,
  PaginationQuickJumper,
  PaginationRoot,
} from '@fex-design/angular/primitive/pagination'

@Component({
  selector: 'nav[tablePaginationBar]',
  standalone: true,
  imports: [
    PaginationRoot,
    PaginationContent,
    PaginationPageButton,
    PaginationNavigationButton,
    PaginationEllipsis,
    PaginationPageSizeSelect,
    PaginationQuickJumper,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagination-bar.html',
})
export class TablePaginationBar {
  readonly total = input.required<number>()
  readonly page = input.required<number>()
  readonly pageSize = input.required<number>()
  readonly pageSizeOptions = input<readonly number[]>([5, 10, 20])
  readonly showTotal = input(true)
  readonly showSizeChanger = input(true)
  readonly showQuickJumper = input(true)
  readonly pageChange = output<{ page: number; pageSize: number }>()

  protected readonly totalClassName = paginationTotalClassName
  protected readonly jumperClassName = paginationJumperGroupClassName
}
