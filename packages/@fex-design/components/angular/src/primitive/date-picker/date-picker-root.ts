import { showTimeInput } from './show-time-input'
import type { DatePickerStyle } from './style'
import { PickerAppearanceToken } from './appearance-context'
import type {
  DatePickerInputProps,
  DatePickerEndpointProps,
  DatePickerCalendarProps,
  DatePickerPopoverProps,
  PickerAppearance,
} from './appearance.types'
import type {
  DatePickerClassNames,
  DatePickerStyles,
} from '@fex-design/core/date-picker/appearance'
import { PickerContainerToken } from './container-context'
import { PickerOwnerToken } from './owner-context'
import { optionalPickerBoolean } from './boolean-input'
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
  type OnChanges,
  type OnInit,
} from '@angular/core'
import type { CalendarDate, CalendarValue, CalendarWeekday } from '@fex-design/core/calendar'
import type {
  DatePickerPicker,
  DatePickerDisabledTime,
  DatePickerDisabledDateInfo,
} from '@fex-design/core/date-picker/types'
import {
  definedPickerOptions,
  getDatePickerPopoverOptions,
} from '@fex-design/core/date-picker/options'
import { Popover } from '@fex-design/angular/primitive/popover'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { DatePickerState, type UseDatePickerOptions } from './use-date-picker'
import type { DatePickerSelectionValue } from './context'

@Component({
  selector: 'div[datePickerRoot]',
  exportAs: 'datePickerRoot',
  standalone: true,
  hostDirectives: [Popover],
  providers: [
    { provide: PickerAppearanceToken, useFactory: () => inject(DatePickerRoot).appearance },
    DatePickerState,
    { provide: PickerOwnerToken, useExisting: DatePickerState },
    { provide: PickerContainerToken, useFactory: () => inject(DatePickerRoot) },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClassName()' },
  templateUrl: './date-picker-root.html',
})
export class DatePickerRoot<TValue extends CalendarValue = CalendarValue>
  implements OnInit, OnChanges
{
  protected readonly hostClassName = createHostClassName('block w-full min-w-0')
  readonly picker = input<DatePickerPicker>()
  readonly value = input<DatePickerSelectionValue<TValue>>()
  readonly defaultValue = input<DatePickerSelectionValue<TValue>>()
  readonly open = input(undefined, { transform: optionalPickerBoolean })
  readonly defaultOpen = input(undefined, { transform: optionalPickerBoolean })
  readonly showTime = input(undefined, { transform: showTimeInput })
  readonly disabledTime = input<DatePickerDisabledTime>()
  readonly needConfirm = input(undefined, { transform: optionalPickerBoolean })
  readonly disabled = input(undefined, { transform: optionalPickerBoolean })
  readonly clearable = input(undefined, { transform: optionalPickerBoolean })
  readonly format = input<string>()
  readonly weekStartsOn = input<CalendarWeekday>()
  readonly minDate = input<CalendarDate>()
  readonly maxDate = input<CalendarDate>()
  readonly disabledDate = input<(date: CalendarDate, info: DatePickerDisabledDateInfo) => boolean>()
  readonly multiple = input(undefined, { transform: optionalPickerBoolean })
  readonly maxCount = input<number>()
  readonly popoverEnabled = input(true, { alias: 'popover', transform: booleanAttribute })
  readonly popoverProps = input<DatePickerPopoverProps>()
  readonly inputProps = input<DatePickerInputProps>()
  readonly calendarProps = input<DatePickerCalendarProps>()
  readonly classNames = input<DatePickerClassNames>()
  readonly styles = input<DatePickerStyles<DatePickerStyle>>()
  readonly appearance = computed<PickerAppearance>(() => ({
    inputProps: this.inputProps(),
    calendarProps: this.calendarProps(),
    popoverProps: this.popoverProps(),
    classNames: this.classNames(),
    styles: this.styles(),
  }))
  readonly change = output<DatePickerSelectionValue<TValue>>()
  readonly openChange = output<boolean>()
  private readonly destroyRef = inject(DestroyRef)
  readonly state = inject(DatePickerState<TValue>)
  readonly popover = inject(Popover)
  readonly context = computed(() => this.state.context())
  private readonly onChange = (value: DatePickerSelectionValue<TValue>) => this.change.emit(value)
  private readonly onOpenChange = (open: boolean) => this.openChange.emit(open)
  constructor() {
    const subscription = this.popover.openChange.subscribe((open) => this.state.setOpen(open))
    this.destroyRef.onDestroy(() => subscription.unsubscribe())
  }
  ngOnChanges() {
    this.state.setOptions(this.options())
  }
  ngOnInit() {
    this.state.setOptions(this.options())
    this.popover.connectOptions(() => ({
      ...getDatePickerPopoverOptions(this.popoverProps()),
      open: this.popoverEnabled() ? this.context().open : false,
      disabled: this.popoverEnabled() ? this.context().disabled : true,
    }))
  }
  registerTrigger(element: HTMLElement | null) {
    this.popover.referenceElement = element
    this.popover.overlay.setReferenceElement(element)
  }
  private options(): UseDatePickerOptions<TValue> {
    return definedPickerOptions({
      picker: this.picker(),
      value: this.value(),
      defaultValue: this.defaultValue(),
      open: this.open(),
      defaultOpen: this.defaultOpen(),
      showTime: this.showTime(),
      disabledTime: this.disabledTime(),
      needConfirm: this.needConfirm(),
      disabled: this.disabled(),
      clearable: this.clearable(),
      format: this.format(),
      weekStartsOn: this.weekStartsOn(),
      minDate: this.minDate(),
      maxDate: this.maxDate(),
      disabledDate: this.disabledDate(),
      multiple: this.multiple(),
      maxCount: this.maxCount(),
      onChange: this.onChange,
      onOpenChange: this.onOpenChange,
    })
  }
}
