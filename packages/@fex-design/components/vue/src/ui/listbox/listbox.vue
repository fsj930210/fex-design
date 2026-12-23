<script setup lang="ts" generic="TItem extends Record<string, unknown>">
import { useAttrs } from 'vue'
import type {
  ListboxFieldNames,
  ListboxGroupInput,
} from '@fex-design/core/selection/normalize-options'
import type { SelectionValue } from '@fex-design/core/selection/types'
import type { ListboxVirtualOptions } from '@fex-design/core/selection/listbox-types'
import { cn } from '@fex-design/utils'
import { ListboxRoot } from '@fex-design/vue/primitive/listbox'
import ListboxBody from './listbox-body.vue'
import type { ListboxClassNames, ListboxOptionState, ListboxStyles } from './types'
import type { ListboxChangeMeta, ListboxOrientation } from './types'

defineOptions({ name: 'Listbox', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 选项数据，必填。支持嵌套 options 分组或平铺 group 字段。 */
    options: readonly (TItem | ListboxGroupInput<TItem>)[]
    /** 字段映射，默认 value:'value'、label:'label'。 */
    fieldNames?: ListboxFieldNames<TItem> | undefined
    value?: SelectionValue | SelectionValue[] | undefined
    defaultValue?: SelectionValue | SelectionValue[] | undefined
    multiple?: boolean | undefined
    /** 是否可选中（"选中"交互：点击/键盘选中）；与 checkable 相互独立、互不隐含。默认 false。 */
    selectable?: boolean | undefined
    /** 勾选模式（"勾选"交互：checkbox 切换、隐含多选，内置全选行）；独立于 selectable，无需同时传 selectable。默认 false。 */
    checkable?: boolean | undefined
    /** checkable 时是否渲染内置全选行；默认 true。 */
    showSelectAll?: boolean | undefined
    disabled?: boolean | undefined
    orientation?: ListboxOrientation | undefined
    variant?: 'default' | 'card' | undefined
    /** 虚拟滚动配置，itemHeight 为每行固定高度，overscan 为视窗外预渲染行数。 */
    virtual?: ListboxVirtualOptions | undefined
    classNames?: ListboxClassNames | undefined
    styles?: ListboxStyles | undefined
    /** false 时不渲染标记部件；自定义标记内容用 #indicator slot。 */
    indicator?: boolean | undefined
  }>(),
  {
    variant: 'default',
    checkable: false,
    showSelectAll: true,
    indicator: true,
  },
)

const emit = defineEmits<{
  change: [value: SelectionValue | SelectionValue[] | undefined, meta: ListboxChangeMeta]
}>()

defineSlots<{
  label?: (props: { item: TItem; state: ListboxOptionState }) => unknown
  indicator?: (props: { item: TItem; state: ListboxOptionState }) => unknown
}>()

const attrs = useAttrs()
const resolvedFieldNames = () =>
  props.fieldNames ?? ({ value: 'value' as const, label: 'label' as const } as ListboxFieldNames<TItem>)
</script>

<template>
  <ListboxRoot
    v-bind="attrs"
    :value="props.value"
    :default-value="props.defaultValue"
    :multiple="props.multiple"
    :selectable="props.selectable"
    :checkable="props.checkable"
    :disabled="props.disabled"
    :orientation="props.orientation"
    :variant="props.variant"
    :class="cn(props.classNames?.root, attrs.class as string | undefined)"
    :style="[props.styles?.root, attrs.style]"
    @change="(value, meta) => emit('change', value, meta)"
  >
    <ListboxBody
      :options="props.options"
      :field-names="resolvedFieldNames()"
      :virtual="props.virtual"
      :show-select-all="props.showSelectAll"
      :class-names="props.classNames"
      :styles="props.styles"
      :indicator="props.indicator"
    >
      <template #label="scope"><slot name="label" v-bind="scope" /></template>
      <template #indicator="scope"><slot name="indicator" v-bind="scope" /></template>
    </ListboxBody>
  </ListboxRoot>
</template>
