import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/primitive/button'
import { ExampleElement } from './example-element'

const variants = ['solid', 'outlined', 'dashed', 'filled', 'text', 'link'] as const
const colors = [
  ['primary', '品牌色'],
  ['danger', '危险'],
  ['warning', '警告'],
  ['success', '成功'],
  ['info', '信息'],
] as const
const customColor: Record<string, string> = {
  '--button-color': '#7c3aed',
  '--button-color-foreground': '#fff',
  '--button-color-hover': '#6d28d9',
  '--button-color-soft': '#f3e8ff',
  '--button-color-soft-hover': '#ede9fe',
  '--button-color-border': '#a78bfa',
}

function styleAttribute(style: Record<string, string>): string {
  return Object.entries(style)
    .map(([name, value]) => `${name}: ${value}`)
    .join('; ')
}

@customElement('button-variants-primitive-example')
export class VariantsExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="grid gap-3">
        ${colors.map(
          ([color, label]) => html`
            <div class="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4">
              <span class="whitespace-nowrap text-sm font-medium">${color}（${label}）</span>
              <div class="flex flex-wrap items-center gap-3">
                ${variants.map(
                  (variant) => html`
                    <primitive-button variant="${variant}" color="${color}">
                      ${variant}
                    </primitive-button>
                  `,
                )}
              </div>
            </div>
          `,
        )}
        <div class="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4">
          <span class="whitespace-nowrap text-sm font-medium">custom（自定义）</span>
          <div class="flex flex-wrap items-center gap-3">
            ${variants.map(
              (variant) => html`
                <primitive-button variant="${variant}" style="${styleAttribute(customColor)}">
                  ${variant}
                </primitive-button>
              `,
            )}
          </div>
        </div>
        <div class="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4">
          <span class="whitespace-nowrap text-sm font-medium">gradient（渐变）</span>
          <primitive-button
            class="w-fit border-transparent bg-linear-to-r from-violet-600 to-cyan-500 text-white hover:brightness-110"
          >
            Gradient
          </primitive-button>
        </div>
      </div>
    `
  }
}
