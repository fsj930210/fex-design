import {
  Badge as PrimitiveBadge,
  BadgeContainer,
  BadgeContent,
  BadgeDot,
  BadgeRibbon as PrimitiveBadgeRibbon,
  BadgeRibbonContainer,
  BadgeRibbonContent,
  type BadgeProps,
} from '@fex-design/react/primitive/badge'
export { BadgeContent, BadgeContainer, BadgeDot, BadgeGroup, BadgeRibbonContainer, BadgeRibbonContent } from '@fex-design/react/primitive/badge'
import {
  getBadgeOffsetTransform,
  type BadgeAttachmentOptions,
  type BadgeClassNames,
  type BadgeRibbonOptions,
  type BadgeStyles,
} from '@fex-design/core'
import { cn } from '@fex-design/utils'
import { type ComponentProps, type CSSProperties, type ReactNode } from 'react'

/** 常用的附着式 Badge 快捷组件；完整组合能力请使用 primitive/badge。 */
export interface BadgeUiProps extends BadgeProps, BadgeAttachmentOptions {
  dot?: boolean
  classNames?: BadgeClassNames
  styles?: BadgeStyles<CSSProperties>
}
export function Badge({
  children,
  count,
  dot = false,
  offset,
  className,
  style,
  classNames,
  styles,
  ...props
}: BadgeUiProps) {
  const indicatorStyle = {
    translate: offset ? 'none' : undefined,
    transform: getBadgeOffsetTransform(offset),
    ...styles?.indicator,
  }
  if (!dot && count === undefined)
    return (
      <PrimitiveBadge
        {...props}
        className={cn(className, classNames?.root)}
        style={{ ...style, ...styles?.root }}
      >
        {children}
      </PrimitiveBadge>
    )
  if (children == null)
    return dot ? (
      <BadgeDot
        {...props}
        className={cn(className, classNames?.indicator)}
        style={{ ...style, ...indicatorStyle }}
      />
    ) : (
      <PrimitiveBadge
        {...props}
        {...(count !== undefined ? { count } : {})}
        className={cn(className, classNames?.indicator)}
        style={{ ...style, ...indicatorStyle }}
      />
    )
  return (
    <BadgeContainer
      className={cn(className, classNames?.root)}
      style={{ ...style, ...styles?.root }}
    >
      <BadgeContent className={classNames?.content} style={styles?.content}>
        {children}
      </BadgeContent>
      {dot ? (
        <BadgeDot {...props} className={classNames?.indicator} style={indicatorStyle} />
      ) : (
        <PrimitiveBadge
          {...props}
          {...(count !== undefined ? { count } : {})}
          className={classNames?.indicator}
          style={indicatorStyle}
        />
      )}
    </BadgeContainer>
  )
}

export interface BadgeRibbonProps extends Omit<ComponentProps<'div'>, 'color'>, BadgeRibbonOptions {
  text?: ReactNode
}
export function BadgeRibbon({
  text,
  color,
  placement,
  className,
  children,
  ...props
}: BadgeRibbonProps) {
  return (
    <BadgeRibbonContainer {...props} className={className}>
      <BadgeRibbonContent>{children}</BadgeRibbonContent>
      <PrimitiveBadgeRibbon
        {...(color !== undefined ? { color } : {})}
        {...(placement !== undefined ? { placement } : {})}
      >
        {text}
      </PrimitiveBadgeRibbon>
    </BadgeRibbonContainer>
  )
}
