import { defineComponent, type PropType, type VNodeChild } from 'vue'

/**
 * 把节点型 prop（`VNodeChild`）放回模板里渲染的极小中转组件。
 * 只在 prop 以 `VNodeChild` 形态接收内容（与 React 侧 `ReactNode` prop 对齐）时使用；
 * 正常结构内容走 slot 或子组件。
 */
export const RenderValue = defineComponent({
  name: 'TableRenderValue',
  props: {
    value: {
      type: null as unknown as PropType<VNodeChild>,
      default: undefined,
    },
  },
  setup(props) {
    return () => props.value as VNodeChild
  },
})
