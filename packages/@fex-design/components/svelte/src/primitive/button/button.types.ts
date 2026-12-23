import type { ButtonAppearanceOptions, ButtonGroupOptions } from '@fex-design/core/button/types'
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements'

export interface ButtonProps extends Omit<HTMLButtonAttributes, 'color'>, ButtonAppearanceOptions {
  ref?: HTMLButtonElement | null
  /** 覆盖 data-slot；透传子组件时用它替换默认的 `button`。 */
  'data-slot'?: string | undefined
  [key: `data-${string}`]: string | undefined
}

export type ButtonGroupProps = HTMLAttributes<HTMLDivElement> & ButtonGroupOptions

export interface ButtonIconProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: HTMLSpanElement | null
  placement?: 'start' | 'end'
}
