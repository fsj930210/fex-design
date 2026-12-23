import { ChangeDetectionStrategy, Component } from '@angular/core'
import {
  ListboxRoot,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemLabel,
} from '@fex-design/angular/primitive/listbox'

interface Option {
  value: string
  label: string
  description: string
}

@Component({
  selector: 'listbox-primitive-custom-item-example',
  standalone: true,
  imports: [ListboxRoot, ListboxItem, ListboxItemIndicator, ListboxItemLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './custom-item.html',
})
export class ListboxPrimitiveCustomItemExample {
  protected readonly contentOptions: Option[] = [
    { value: 'content', label: '自定义内容', description: '条目内部结构完全自由组合' },
    { value: 'plain', label: '对照条目', description: '同一结构作用于所有条目' },
  ]

  protected readonly indicatorOptions: Option[] = [
    { value: 'indicator', label: '自定义标记', description: '子元素用星形替换勾选图标' },
    { value: 'plain', label: '对照条目', description: '同样使用自定义标记' },
  ]

  protected readonly noneOptions: Option[] = [
    { value: 'none', label: '移除标记', description: '不渲染 listboxItemIndicator，选中只保留底色' },
    { value: 'plain', label: '对照条目', description: '同样没有标记' },
  ]
}
