import type { ButtonAppearanceOptions, ButtonGroupOptions } from '@fex-design/core/button/types'
import type { ButtonHTMLAttributes } from 'vue'

export interface ButtonProps extends ButtonAppearanceOptions {
  type?: ButtonHTMLAttributes['type']
  /** 覆盖 data-slot；透传子组件时用它替换默认的 `button`。 */
  'data-slot'?: string | undefined
}

export interface ButtonGroupProps extends ButtonGroupOptions {}
