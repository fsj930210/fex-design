import type { ButtonAppearanceOptions } from '@fex-design/core/button/types'

/**
 * Primitive Button 的属性。
 *
 * Lit 组件以自定义元素形式使用：原生属性（`aria-*`、`dir`、`style`、`class`、
 * 事件监听等）直接作为元素属性书写，不需要在类型里逐项重声明。
 */
/** shadow 模式可覆盖的内部结构 class（key 为稳定 slot 名）。 */
export interface ButtonClassMap {
  button?: string
}

export interface ButtonProps extends ButtonAppearanceOptions {
  /** 按钮类型；submit / reset 会通过 ElementInternals 关联所在表单。 */
  type?: 'button' | 'submit' | 'reset'
  /** 覆盖 data-slot；透传子组件时用它替换默认的 `button`。 */
  'data-slot'?: string
  /** 是否禁用按钮。 */
  disabled?: boolean
}
