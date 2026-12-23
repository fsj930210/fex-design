import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button, ButtonGroup, ButtonIcon } from '@fex-design/lit/primitive/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

const directions = ['ltr', 'rtl'] as const

@customElement('button-direction-primitive-example')
export class DirectionExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="grid w-full gap-6 sm:grid-cols-2">
        ${directions.map(
          (direction) => html`
            <section class="grid gap-3 rounded-lg border p-4">
              <strong>${direction === 'ltr' ? 'LTR · 中文示例' : 'RTL · مثال عربي'}</strong>
              <div class="flex flex-wrap gap-3">
                <primitive-button dir="${direction}">
                  <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
                  ${direction === 'ltr' ? '前置图标' : 'أيقونة البداية'}
                </primitive-button>
                <primitive-button dir="${direction}">
                  ${direction === 'ltr' ? '后置图标' : 'أيقونة النهاية'}
                  <primitive-button-icon placement="end"><icon-plus></icon-plus></primitive-button-icon>
                </primitive-button>
              </div>
              <primitive-button-group dir="${direction}">
                <primitive-button>${direction === 'ltr' ? '第一项' : 'الأول'}</primitive-button>
                <primitive-button>
                  ${direction === 'ltr' ? '中间项' : 'الأوسط'}
                </primitive-button>
                <primitive-button>
                  ${direction === 'ltr' ? '最后一项' : 'الأخير'}
                </primitive-button>
              </primitive-button-group>
            </section>
          `,
        )}
      </div>
    `
  }
}
