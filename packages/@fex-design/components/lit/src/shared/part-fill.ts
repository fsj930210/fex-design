import { css } from 'lit'

/**
 * shadow 模式内部语义元素填充宿主。
 *
 * light 模式下宿主自身是 flex/grid item，被外层容器拉伸（align 默认 stretch、
 * grid 单元格等）；shadow 模式下拉伸落在宿主上，内部语义元素不会跟随，
 * 导致与 light 的尺寸不一致。此规则让内部元素填满宿主：
 *
 * - 宿主未被拉伸（width: auto 的收缩上下文）时，百分比按 intrinsic 解析，
 *   等价于内容宽度，无副作用；
 * - 用 `:where(:host)` 把优先级压到 (0,1,0)，任何用户宽度类（w-* / size-*）
 *   与内联 style 都能覆盖它。
 */
export const partFillStyles = css`
  :where(:host) > [part] {
    width: 100%;
  }
  /* 连接式按钮组：内部按钮带 -ms-px 负边距，100% 宽度会让边框贴成双线；
     补回 1px 让相邻边框重叠，与 light 模式 host 上的 -ms-px 效果一致。 */
  :host(
      :where([data-group-connected='true'][data-group-orientation='horizontal'][data-group-position='middle'])
    )
    > :where([part]),
  :host(
      :where([data-group-connected='true'][data-group-orientation='horizontal'][data-group-position='last'])
    )
    > :where([part]) {
    width: calc(100% + 1px);
  }
`
