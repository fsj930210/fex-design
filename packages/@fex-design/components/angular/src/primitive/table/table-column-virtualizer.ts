import { booleanAttribute, Directive, input } from '@angular/core'
import {
  injectTableColumnVirtual,
  type UseTableColumnVirtualOptions,
} from './helpers/table-column-virtual'

/**
 * 列虚拟化桥接指令：必须放在 `tableRoot` 子树内，才能拿到真正滚动的视口。
 * 不包裹 DOM，只把计算出的 `columnWindow()` 通过 exportAs 暴露给同一模板的 colgroup / 表头 / 行。
 */
@Directive({
  selector: 'ng-container[tableColumnVirtualizer]',
  standalone: true,
  exportAs: 'tableColumnVirtualizer',
})
export class TableColumnVirtualizer {
  readonly widths = input.required<readonly number[]>()
  readonly overscan = input<number | undefined>(undefined)
  readonly pinnedIndices = input<ReadonlySet<number> | undefined>(undefined)
  readonly enabled = input(true, { transform: booleanAttribute })

  readonly columnWindow = injectTableColumnVirtual(
    (): UseTableColumnVirtualOptions => ({
      widths: this.widths(),
      ...(this.overscan() === undefined ? {} : { overscan: this.overscan()! }),
      ...(this.pinnedIndices() ? { pinnedIndices: this.pinnedIndices()! } : {}),
      enabled: this.enabled(),
    }),
  )
}
