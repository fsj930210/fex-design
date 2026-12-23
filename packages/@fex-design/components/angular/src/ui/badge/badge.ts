import {
  badgeClassName,
  badgeDotClassName,
  badgeDotColorClassName,
  badgeRibbonRootClassName,
  badgeRootClassName,
} from '@fex-design/components-styles/badge'
import {
  getBadgeOffsetTransform,
  isBadgePresetColor,
  type BadgeAttachmentOptions,
  type BadgeClassNames,
  type BadgeOptions,
  type BadgePresetColor,
  type BadgeStyles,
} from '@fex-design/core'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { BadgeRibbon as PrimitiveBadgeRibbon, BadgeRibbonContent } from '@fex-design/angular/primitive/badge'
import { BADGE_ITEM } from '@fex-design/angular/primitive/badge/badge-item'
export { BadgeGroup } from '@fex-design/angular/primitive/badge'

@Component({
  selector: 'span[badge]',
  standalone: true,
  providers: [{ provide: BADGE_ITEM, useExisting: forwardRef(() => Badge) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    '[attr.data-slot]': 'attached() ? "badge-root" : "badge"',
    '[attr.data-size]': 'attached() ? null : size()',
    '[style]': 'styles().root',
    '[style.--badge-color]': 'customColor()',
  },
  templateUrl: './badge.html',
  styleUrl: './badge.css',
})
export class Badge {
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef)
  readonly count = input<BadgeOptions['count']>()
  readonly dot = input(false, { transform: booleanAttribute })
  readonly color = input<BadgeOptions['color']>()
  readonly size = input<NonNullable<BadgeOptions['size']>>('md')
  readonly showZero = input<NonNullable<BadgeOptions['showZero']>>(false)
  readonly overflowCount = input<BadgeOptions['overflowCount']>()
  readonly offset = input<BadgeAttachmentOptions['offset']>()
  readonly classNames = input<BadgeClassNames>({})
  readonly styles = input<BadgeStyles<string>>({})
  protected readonly presetColor = computed<BadgePresetColor | undefined>(() => {
    const color = this.color()
    return isBadgePresetColor(color) ? color : undefined
  })
  protected readonly customColor = computed(() =>
    this.color() && !this.presetColor() ? this.color() : undefined,
  )
  protected readonly attached = computed(() => this.dot() || this.count() !== undefined)
  protected readonly hostClassName = createHostClassName(
    () =>
      `${
        this.attached()
          ? badgeRootClassName
          : badgeClassName({ color: this.presetColor(), size: this.size() })
      } ${this.classNames().root ?? ''}`,
  )
  protected readonly value = computed(() => {
    const count = this.count()
    const limit = this.overflowCount()
    return typeof count === 'number' && limit !== undefined && count > limit ? `${limit}+` : count
  })
  protected readonly visible = computed(
    () => this.dot() || (this.value() !== undefined && (this.value() !== 0 || this.showZero())),
  )
  protected readonly indicatorClassName = computed(() =>
    this.dot()
      ? `${badgeDotClassName({ size: this.size() })} ${badgeDotColorClassName({ color: this.presetColor() })} ${this.classNames().indicator ?? ''}`
      : `${badgeClassName({ color: this.presetColor(), size: this.size() })} ${this.classNames().indicator ?? ''}`,
  )
  protected readonly offsetTransform = computed(() => getBadgeOffsetTransform(this.offset()))
}

@Component({
  selector: 'div[badgeRibbon]',
  standalone: true,
  imports: [PrimitiveBadgeRibbon, BadgeRibbonContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClassName()', 'data-slot': 'badge-ribbon-root' },
  templateUrl: './badge-ribbon.html',
})
export class BadgeRibbon {
  readonly text = input('')
  readonly color = input<NonNullable<BadgeOptions['color']>>('primary')
  readonly placement = input<'start' | 'end'>('end')
  protected readonly hostClassName = createHostClassName(badgeRibbonRootClassName)
}
