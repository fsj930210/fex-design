import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import { SortableOverlay, SortableRegion, SortableRoot } from '@fex-design/react/primitive/sortable'
import { cn } from '@fex-design/utils'
import { SortableUiContext } from './sortable-context'
import { findSortableIndex } from './sortable-index'
import { SortableRow, SortableRowContent } from './sortable-row'
import type { SortableProps, SortableRegionConfig } from './types'

/**
 * UI Sortable：按 items 渲染整组列表，组合 Primitive Root / Region / Item / Overlay。
 * 行内容默认渲染 id 文本，传 renderItem 可自定义；扁平 items 渲染在默认区域，对象 items 按 regions 渲染多区域。
 * 行不是一张列表时（树、分组、任意自定义行），传 renderRows 接管整块行区，区域与行由调用方自己组合。
 */
export function Sortable<TItems extends SortableItems>({
  items,
  renderItem = defaultSortableRenderItem,
  renderRows,
  overlay = true,
  regions,
  classNames,
  styles,
  className,
  style,
  ...rootProps
}: SortableProps<TItems>) {
  return (
    <SortableRoot
      items={items}
      {...rootProps}
      className={cn(classNames?.root, className)}
      style={styles?.root ? { ...styles.root, ...style } : style}
    >
      {(state) => (
        <SortableUiContext
          value={{
            renderItem,
            ...(classNames ? { classNames } : {}),
            ...(styles ? { styles } : {}),
          }}
        >
          {renderRows
            ? renderRows({ items: state.items })
            : Array.isArray(state.items)
              ? state.items.map((id, index) => <SortableRow key={id} id={id} index={index} />)
              : resolveRegions(regions, state.items).map((region) => (
                  <SortableRegion
                    key={region.containerId}
                    containerId={region.containerId}
                    className={classNames?.region}
                    style={styles?.region}
                  >
                    {region.label ? (
                      <span className={classNames?.regionLabel} style={styles?.regionLabel}>
                        {region.label}
                      </span>
                    ) : null}
                    {(state.items as Record<string, string[]>)[region.containerId]?.map(
                      (id, index) => (
                        <SortableRow
                          key={id}
                          id={id}
                          index={index}
                          containerId={region.containerId}
                        />
                      ),
                    )}
                  </SortableRegion>
                ))}
          {overlay ? (
            <SortableOverlay
              // 浮层是 item 的副本：没单独给 overlay 样式时直接沿用 item 的，避免手抄一份必然漂移。
              className={classNames?.overlay ?? classNames?.item}
              style={styles?.overlay ?? styles?.item}
            >
              {({ activeId }) => (
                <SortableRowContent
                  id={activeId}
                  index={findSortableIndex(state.items, activeId)}
                />
              )}
            </SortableOverlay>
          ) : null}
        </SortableUiContext>
      )}
    </SortableRoot>
  )
}

function resolveRegions(
  regions: SortableRegionConfig[] | undefined,
  items: Record<string, string[]>,
): SortableRegionConfig[] {
  return regions ?? Object.keys(items).map((containerId) => ({ containerId }))
}

/** 缺省行内容：组件不从 id 推断文案，直接渲染 id 本身。 */
function defaultSortableRenderItem(id: SortableId): string {
  return id
}
