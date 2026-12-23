import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button, ButtonGroup } from '@fex-design/lit/ui/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

const directions = ['ltr', 'rtl'] as const

@customElement('button-direction-ui-example')
export class DirectionExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="grid w-full gap-6 sm:grid-cols-2">
        ${directions.map(
          (direction) => html`
            <section class="grid gap-3 rounded-lg border p-4">
              <strong>${direction === 'ltr' ? 'LTR · 中文示例' : 'RTL · مثال عربي'}</strong>
              <div class="flex flex-wrap gap-3">
                <ui-button dir="${direction}">
                  <icon-plus slot="start"></icon-plus>
                  ${direction === 'ltr' ? '前置图标' : 'أيقونة البداية'}
                </ui-button>
                <ui-button dir="${direction}" icon-placement="end">
                  <icon-plus slot="end"></icon-plus>
                  ${direction === 'ltr' ? '后置图标' : 'أيقونة النهاية'}
                </ui-button>
              </div>
              <primitive-button-group dir="${direction}">
                <ui-button>${direction === 'ltr' ? '第一项' : 'الأول'}</ui-button>
                <ui-button>${direction === 'ltr' ? '中间项' : 'الأوسط'}</ui-button>
                <ui-button>${direction === 'ltr' ? '最后一项' : 'الأخير'}</ui-button>
              </primitive-button-group>
            </section>
          `,
        )}
      </div>
    `
  }
}
