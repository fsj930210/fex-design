import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core'
import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
  ListboxItemIndicator,
} from '@fex-design/angular/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'
import type { SelectionValue } from '@fex-design/core/selection/types'

interface Option {
  value: string
  label: string
}

@Component({
  selector: 'listbox-primitive-checkable-example',
  standalone: true,
  imports: [ListboxRoot, ListboxList, ListboxItemLabel, ListboxItemIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid w-full max-w-md gap-3">
      <div listboxRoot checkable [defaultValue]="['react', 'vue']">
        <div listboxList [groups]="groups" [rowTemplate]="row"></div>
        <!-- 行模板必须声明在 listboxRoot 内部：嵌入视图的元素注入器沿声明位置解析，
             声明在根外会导致 listboxItem 拿不到根上下文（NG0201），条目全部渲染失败。
             同样因为拿不到 item 上下文，indicator 显式传入 value/selected 走 checkbox 分支。 -->
        <ng-template #row let-option>
          <span
            listboxItemIndicator
            [itemValue]="option.value"
            [selected]="isChecked(option.value)"
          ></span>
          <span listboxItemLabel>{{ option.label }}</span>
        </ng-template>
      </div>
    </div>
  `,
})
export class ListboxPrimitiveCheckableExample {
  // 勾选态直接读 root 的 core snapshot；不要用镜像 signal + (change) 事件，
  // 因为原生 checkbox 的 change 会冒泡到同一个 div，镜像会被误清空。
  private readonly root = viewChild(ListboxRoot)

  protected isChecked(value: SelectionValue) {
    return this.root()?.snapshot().values.includes(value) ?? false
  }

  protected readonly groups = normalizeListboxOptions(
    [
      { value: 'react', label: 'React' },
      { value: 'vue', label: 'Vue' },
      { value: 'solid', label: 'Solid' },
      { value: 'svelte', label: 'Svelte' },
      { value: 'angular', label: 'Angular' },
      { value: 'qwik', label: 'Qwik' },
      { value: 'preact', label: 'Preact' },
      { value: 'lit', label: 'Lit' },
    ] satisfies Option[],
    { value: 'value', label: 'label' },
  )
}
