import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Pagination } from '@fex-design/angular/ui/pagination'
import { Button } from '@fex-design/angular/ui/button'
@Component({
  selector: 'pagination-hide-on-single-page-example',
  standalone: true,
  imports: [Pagination, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hide-on-single-page.html',
})
export class PaginationHideOnSinglePageExample {
  readonly total = signal(5)
}
