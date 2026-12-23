import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import { SortableOverlay, SortableRegion, SortableRoot } from '@fex-design/solid/primitive/sortable'
import { cn } from '@fex-design/utils'
import { For, Show, splitProps } from 'solid-js'
import { SortableUiContext } from './sortable-context'
import {
  findSortableIndex,
  mergeSortableStyle,
  resolveSortableRegions,
  sortableRegionRows,
} from './sortable-helpers'
import { SortableRow, SortableRowContent } from './sortable-row'
import type { SortableProps } from './types'

/**
 * UI Sortable：按 items 渲染整组列表，组合 Primitive Root / Region / Item / Overlay。
 * 行内容默认渲染 id 文本，传 renderItem 可自定义；扁平 items 渲染在默认区域，对象 items 按 regions 渲染多区域。
 * 行不是一张列表时（树、分组、任意自定义行），传 renderRows 接管整块行区，区域与行由调用方自己组合。
 */
export function Sortable<TItems extends SortableItems>(props: SortableProps<TItems>) {
  const [local, rest] = splitProps(props, [
    'items',
    'renderItem',
    'renderRows',
    'overlay',
    'regions',
    'classNames',
    'styles',
    'class',
    'style',
  ])

  const context = () => ({
    renderItem: local.renderItem ?? defaultSortableRenderItem,
    classNames: local.classNames,
    styles: local.styles,
  })

  return (
    <SortableRoot
      items={local.items}
      {...rest}
      class={cn(local.classNames?.root, local.class)}
      style={mergeSortableStyle(local.style, local.styles?.root)}
    >
      {(state) => (
        <SortableUiContext.Provider value={context()}>
          {local.renderRows ? (
            local.renderRows({ items: state.items })
          ) : Array.isArray(state.items) ? (
            <For each={state.items as string[]}>
              {(id, index) => <SortableRow id={id} index={index()} />}
            </For>
          ) : (
            <For each={resolveSortableRegions(local.regions, state.items)}>
              {(region) => (
                <SortableRegion
                  containerId={region.containerId}
                  class={local.classNames?.region}
                  style={local.styles?.region}
                >
                  <Show when={region.label}>
                    <span class={local.classNames?.regionLabel} style={local.styles?.regionLabel}>
                      {region.label}
                    </span>
                  </Show>
                  <For each={sortableRegionRows(state.items, region.containerId)}>
                    {(id, index) => (
                      <SortableRow id={id} index={index()} containerId={region.containerId} />
                    )}
                  </For>
                </SortableRegion>
              )}
            </For>
          )}
          <Show when={local.overlay ?? true}>
            <SortableOverlay
              // 浮层是 item 的副本：没单独给 overlay 样式时直接沿用 item 的，避免手抄一份必然漂移。
              class={local.classNames?.overlay ?? local.classNames?.item}
              style={local.styles?.overlay ?? local.styles?.item}
            >
              {({ activeId }) => (
                <SortableRowContent
                  id={activeId}
                  index={findSortableIndex(state.items, activeId)}
                />
              )}
            </SortableOverlay>
          </Show>
        </SortableUiContext.Provider>
      )}
    </SortableRoot>
  )
}

/** 缺省行内容：组件不从 id 推断文案，直接渲染 id 本身。 */
function defaultSortableRenderItem(id: SortableId): string {
  return id
}
