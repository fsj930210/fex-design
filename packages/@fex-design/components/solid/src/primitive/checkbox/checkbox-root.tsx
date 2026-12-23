import {
  checkboxRootClassName,
  type CheckboxStyleProps,
} from '@fex-design/components-styles/checkbox'
import type { CheckboxValue } from '@fex-design/core/checkbox/types'
import { cn } from '@fex-design/utils'
import { createUniqueId, splitProps, type JSX, type ParentProps } from 'solid-js'
import { RootContext } from './checkbox-context'

export interface CheckboxRootProps
  extends ParentProps<JSX.HTMLAttributes<HTMLDivElement>>, CheckboxStyleProps {
  value?: CheckboxValue
  disabled?: boolean
}
export type CheckboxProps = CheckboxRootProps

export function CheckboxRoot(props: CheckboxRootProps) {
  const [local, rest] = splitProps(props, ['value', 'disabled', 'size', 'class', 'children'])
  const controlId = createUniqueId()
  return (
    <RootContext.Provider
      value={{
        controlId,
        // Solid context 对象不会自动跟踪普通属性；用 getter 让 CheckboxControl
        // 在 JSX 中读取时建立依赖，root 的 value/disabled 后续变化才能同步到原生 input。
        get value() {
          return local.value
        },
        get disabled() {
          return local.disabled
        },
      }}
    >
      <div
        {...rest}
        data-slot="checkbox-root"
        data-size={local.size ?? 'md'}
        class={cn(checkboxRootClassName({ size: local.size }), local.class)}
      >
        {local.children}
      </div>
    </RootContext.Provider>
  )
}

export { CheckboxRoot as Checkbox }
