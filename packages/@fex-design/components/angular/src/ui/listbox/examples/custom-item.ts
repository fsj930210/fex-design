import { ChangeDetectionStrategy, Component } from '@angular/core'
import { Listbox } from '@fex-design/angular/ui/listbox'

interface Option {
  value: string
  label: string
  description: string
}

@Component({
  selector: 'listbox-ui-custom-item-example',
  standalone: true,
  imports: [Listbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-item.html',
})
export class ListboxUiCustomItemExample {
  // 每段开启 selectable 并默认选中演示条目，另附一个对照条目：
  // 自定义内容、自定义标记、选中态与移除标记的差异全部真实可见。
  protected readonly contentOptions: Option[] = [
    { value: 'content', label: '自定义内容', description: 'labelRender 渲染标题 + 描述两行' },
    { value: 'plain', label: '对照条目', description: '同一 label 作用于所有条目' },
  ]

  protected readonly indicatorOptions: Option[] = [
    { value: 'indicator', label: '自定义标记', description: 'indicator 模板用星形替换勾选图标' },
    { value: 'plain', label: '对照条目', description: '同样使用自定义标记' },
  ]

  protected readonly noneOptions: Option[] = [
    { value: 'none', label: '移除标记', description: '[indicator]="false"，选中只保留底色' },
    { value: 'plain', label: '对照条目', description: '同样没有标记' },
  ]
}
