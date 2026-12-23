import { css } from 'lit'

/**
 * shadow 模式下 host 必须保留 disabled / aria-disabled 属性（语义与 a11y），
 * 但文档全局 `[disabled], [aria-disabled='true']`（styles/globals.css）会因此
 * 给 host 再叠一层 `color: disabled-foreground` 与 `opacity: 0.5`。
 *
 * light 模式 host 就是按钮本身，CVA 的 `data-[loading]:opacity-75` 等类能盖住它；
 * shadow 模式这些类在内部按钮上，host 无人覆盖，于是 host 的 0.5 与内部按钮的
 * 0.75 相乘，整体发灰。阴影树的 !important 在级联中压过文档普通声明，
 * 这里把 host 的中继视觉清零，禁用/加载态完全由内部按钮的 CVA 表达。
 */
export const hostStateResetStyles = css`
  :host([disabled]),
  :host([aria-disabled='true']) {
    color: inherit !important;
    opacity: 1 !important;
  }
`
