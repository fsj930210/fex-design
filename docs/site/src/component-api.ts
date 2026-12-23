import type { ApiProperty, ComponentApi, Framework } from './types'

/**
 * 解析组件在指定框架下的 API。
 *
 * `fallbackFrameworks` 用于类型条目（types）继承组件级的类型别名映射：
 * 类型定义通常不重复写 typeOverrides，靠继承保证同一份别名在各框架下
 * 显示成对应名字（ReactNode / JSX.Element / Snippet / VNode / TemplateRef）。
 * 只继承 typeOverrides，不继承 omitProps 与 slots —— 类型条目没有插槽，
 * 也不该被组件级的 prop 过滤影响。
 */
export function resolveComponentApi(
  value: ComponentApi,
  framework: Framework,
  fallbackFrameworks?: ComponentApi['frameworks'],
) {
  const native = value.frameworks?.[framework]
  const fallbackNative = fallbackFrameworks?.[framework]
  const typeOverrides = { ...fallbackNative?.typeOverrides, ...native?.typeOverrides }
  const props = (native?.props ?? value.props ?? [])
    .filter((property) => !native?.omitProps?.includes(property.name))
    .map((property) => ({
      ...property,
      type: Object.entries(typeOverrides).reduce(
        (type, [from, to]) => type.replaceAll(from, to),
        property.type,
      ),
    }))
  const className = framework === 'react' ? 'className' : 'class'
  const styleType = {
    react: 'CSSProperties',
    vue: 'StyleValue',
    solid: 'JSX.CSSProperties',
    svelte: 'string',
    angular: 'string',
    lit: 'string',
  }[framework]
  const nativeProps: ApiProperty[] = value.nativeElement
    ? [
        ...(props.some((property) => property.name === className)
          ? []
          : [
              {
                name: className,
                type: 'string',
                description: `追加到原生 ${value.nativeElement} 的 ${className}。`,
              },
            ]),
        ...(props.some((property) => property.name === 'style')
          ? []
          : [
              {
                name: 'style',
                type: styleType,
                description: `追加到原生 ${value.nativeElement} 的内联样式。`,
              },
            ]),
      ]
    : []
  return {
    props: [...props, ...nativeProps],
    events: native?.events ?? value.events ?? [],
    slots: native?.slots ?? value.slots ?? [],
    slotLabel: native?.slotLabel ?? 'Slots',
  }
}
