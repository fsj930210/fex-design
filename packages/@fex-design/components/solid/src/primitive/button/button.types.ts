import type { ButtonAppearanceOptions, ButtonGroupOptions } from '@fex-design/core/button/types'
import type { JSX, ParentProps } from 'solid-js'

export type ButtonProps = ParentProps<
  Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> &
    ButtonAppearanceOptions & {
      /** 覆盖 data-slot；透传子组件时用它替换默认的 `button`。 */
      'data-slot'?: string | undefined
      [key: `data-${string}`]: string | undefined
    }
>

export type ButtonGroupProps = ParentProps<JSX.HTMLAttributes<HTMLDivElement> & ButtonGroupOptions>

export type ButtonIconProps = ParentProps<
  JSX.HTMLAttributes<HTMLSpanElement> & {
    placement?: 'start' | 'end'
    'data-icon'?: string | undefined
  }
>
