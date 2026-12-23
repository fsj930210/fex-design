import type { AlertUiOptions } from '@fex-design/core/alert/types'
import { CircleCheckIcon } from '@fex-design/react/icons/circle-check'
import { CircleXIcon } from '@fex-design/react/icons/circle-x'
import { InfoIcon } from '@fex-design/react/icons/info'
import { TriangleAlertIcon } from '@fex-design/react/icons/triangle-alert'
import { XIcon } from '@fex-design/react/icons/x'
import { alertCloseClassName } from '@fex-design/components-styles/alert'
import { cn } from '@fex-design/utils'
import { useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import {
  Alert as PrimitiveAlert,
  AlertAction,
  AlertContent,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  type AlertProps as PrimitiveAlertProps,
} from '@fex-design/react/primitive/alert'

export interface AlertProps
  extends Omit<PrimitiveAlertProps, 'title'>, AlertUiOptions<ReactNode, CSSProperties> {
  onClose?: ComponentProps<'button'>['onClick']
}

const icons = {
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleXIcon,
}

export function Alert({
  type = 'info',
  variant = 'filled',
  title,
  description,
  showIcon = false,
  icon,
  action,
  closable = false,
  closeIcon,
  onClose,
  className,
  style,
  classNames,
  styles,
  children,
  ...props
}: AlertProps) {
  const [visible, setVisible] = useState(true)
  if (!visible) return null
  const BuiltinIcon = icons[type]
  return (
    <PrimitiveAlert
      {...props}
      type={type}
      variant={variant}
      className={cn(className, classNames?.root)}
      style={{ ...style, ...styles?.root }}
    >
      {showIcon ? (
        <AlertIcon
          aria-hidden="true"
          className={classNames?.icon}
          style={styles?.icon}
        >
          {icon ?? <BuiltinIcon />}
        </AlertIcon>
      ) : null}
      <AlertContent className={classNames?.content} style={styles?.content}>
        {title ? (
          <AlertTitle className={classNames?.title} style={styles?.title}>
            {title}
          </AlertTitle>
        ) : null}
        {description || children ? (
          <AlertDescription className={classNames?.description} style={styles?.description}>
            {description ?? children}
          </AlertDescription>
        ) : null}
      </AlertContent>
      {action ? (
        <AlertAction className={classNames?.action} style={styles?.action}>
          {action}
        </AlertAction>
      ) : null}
      {closable ? (
        <button
          type="button"
          aria-label="Close alert"
          data-slot="alert-close"
          className={cn(alertCloseClassName, classNames?.close)}
          style={styles?.close}
          onClick={(event) => {
            onClose?.(event)
            if (!event.defaultPrevented) setVisible(false)
          }}
        >
          {closeIcon ?? <XIcon />}
        </button>
      ) : null}
    </PrimitiveAlert>
  )
}
