/// <reference types="vue/jsx" />
import { defineComponent } from 'vue'
import {
  sortableCustomRenderClassNames as ui,
  sortableCustomRenderDetail,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'

/**
 * 业务系统里已有的卡片组件（真实项目中是独立 .vue 文件）：
 * 只认 id / index，不 import 任何 Sortable API，也不知道自己会被拖拽。
 */
export const TaskCard = defineComponent({
  name: 'TaskCard',
  props: {
    id: { type: String, required: true },
    index: { type: Number, required: true },
  },
  inheritAttrs: false,
  setup(props, { attrs }) {
    return () => {
      const row = sortableDemoRow(props.id)
      const detail = sortableCustomRenderDetail(props.id)

      return (
        <div {...attrs} class={ui.card}>
          <span class={ui.index}>{props.index}</span>
          <div class={ui.body}>
            <span class={ui.title}>{row.title}</span>
            <span class={ui.description}>{detail.description}</span>
          </div>
          <span class={ui.status}>{detail.status}</span>
          <span class={ui.meta}>{row.meta}</span>
        </div>
      )
    }
  },
})
