import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { DatePicker } from '@fex-design/angular/ui/date-picker'
@Component({
  selector: 'date-picker-container-example',
  standalone: true,
  imports: [DatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './container.html',
})
export class DatePickerContainerExample {
  readonly open = signal(true)
}
