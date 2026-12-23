import { ChangeDetectionStrategy, Component, input } from '@angular/core'
import { Button } from '@fex-design/angular/primitive/button'

/** 分组行的分组值与条数（展开按钮来自工厂展开列）。 */
@Component({
  selector: 'div[groupToggleCell]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<span class="font-medium">{{ label() }}<span class="ml-2 text-xs font-normal text-muted-foreground">{{ count() }} 条</span></span>`,
})
export class GroupToggleCell {
  readonly label = input.required<string>()
  readonly count = input.required<number>()
}

/** 分组模式下普通行的 Name 单元格。 */
@Component({
  selector: 'div[groupNameCell]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<div class="pl-6">{{ name() }}</div>`,
})
export class GroupNameCell {
  readonly name = input.required<string>()
}

/** 分组聚合单元格。 */
@Component({
  selector: 'span[groupAverageCell]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<span class="text-muted-foreground">平均 {{ value() }}</span>`,
})
export class GroupAverageCell {
  readonly value = input.required<number>()
}

/** `capitalize` 文本单元格。 */
@Component({
  selector: 'span[capitalizeCell]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<span class="capitalize">{{ text() }}</span>`,
})
export class CapitalizeCell {
  readonly text = input.required<string>()
}

/** 等宽数字单元格。 */
@Component({
  selector: 'span[tabularCell]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<span class="tabular-nums">{{ text() }}</span>`,
})
export class TabularCell {
  readonly text = input.required<string>()
}

/** 行固定按钮：固定在 top / bottom 时显示实心图钉并切换为前景色。 */
@Component({
  selector: 'span[pinRowCell]',
  standalone: true,
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <button
      button
      type="button"
      variant="text"
      size="icon-sm"
      [attr.aria-label]="pinned() ? 'Unpin ' + name() : 'Pin ' + name() + ' to top'"
      [attr.data-pinned]="pinned() || undefined"
      [class]="pinned() ? 'text-foreground' : 'text-muted-foreground'"
      (click)="onToggle()()"
    >
      @if (pinned()) {
        <svg
          class="size-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 17v5" />
          <path
            d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"
          />
        </svg>
      } @else {
        <svg
          class="size-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 17v5" />
          <path d="M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89" />
          <path d="m2 2 20 20" />
          <path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11" />
        </svg>
      }
    </button>
  `,
})
export class PinRowCell {
  readonly pinned = input.required<false | 'top' | 'bottom'>()
  readonly name = input.required<string>()
  readonly onToggle = input.required<() => void>()
}
