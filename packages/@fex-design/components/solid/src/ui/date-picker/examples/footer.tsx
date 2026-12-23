import { DatePicker, RangePicker, DatePickerConfirm } from '@fex-design/solid/ui/date-picker'
export function DatePickerFooterExample() {
  return (
    <div class="flex flex-wrap items-start gap-4">
      <DatePicker footer={null} />
      <DatePicker footer={<span>自定义底部</span>} />
      <RangePicker needConfirm footer={<DatePickerConfirm>提交范围</DatePickerConfirm>} />
    </div>
  )
}
