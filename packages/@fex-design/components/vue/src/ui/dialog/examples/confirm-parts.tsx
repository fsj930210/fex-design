/// <reference types="vue/jsx" />

/** 确认弹窗标题：命令式实例也能收到框架原生的 JSX 内容。 */
export function ConfirmTitle() {
  return <span class="text-danger">确认删除</span>
}

/** 确认弹窗正文。 */
export function ConfirmContent() {
  return (
    <p>
      删除后无法恢复，
      <strong>请确认是否继续。</strong>
    </p>
  )
}
