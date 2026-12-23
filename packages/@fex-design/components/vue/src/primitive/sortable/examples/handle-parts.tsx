/// <reference types="vue/jsx" />
import { defineComponent } from 'vue'
import {
  sortableDemoClassNames as classNames,
  sortableDemoHandleSlot,
  sortableDemoRow,
} from '@fex-design/docs-shared/sortable-demo'
import { GripVerticalIcon } from '@fex-design/vue/icons/grip-vertical'
import { SortableHandle } from '@fex-design/vue/primitive/sortable'

/**
 * 行内容：把手在行首 / 行中 / 行尾完全由这段排版决定。
 * 组件不知道把手在哪，所以同一个列表里三种位置可以同时存在。
 */
export const HandleRowContent = defineComponent({
  name: 'HandleRowContent',
  props: { id: { type: String, required: true } },
  setup(props) {
    return () => {
      const row = sortableDemoRow(props.id)
      const slot = sortableDemoHandleSlot(props.id)
      const handle = () => (
        <SortableHandle class={classNames.handle} aria-label={`拖动 ${row.title} 调整顺序`}>
          <GripVerticalIcon class="size-4" />
        </SortableHandle>
      )
      const title = <span class={classNames.rowTitle}>{row.title}</span>
      const spacer = () => <span class={classNames.rowSpacer} />
      const meta = <span class={classNames.rowMeta}>{row.meta}</span>

      if (slot === 'start') return [handle(), title, spacer(), meta]
      if (slot === 'middle') return [title, spacer(), handle(), spacer(), meta]
      return [title, spacer(), meta, handle()]
    }
  },
})
