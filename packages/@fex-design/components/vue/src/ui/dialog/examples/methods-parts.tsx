/// <reference types="vue/jsx" />
import { Dialog, type DialogRequestHandle } from '@fex-design/vue/ui/dialog'
import { Button } from '@fex-design/vue/ui/button'

type Mode = 'update' | 'destroy' | 'destroyAll'

/**
 * 命令式弹窗的内容：渲染函数给实例提供框架原生内容。
 * `handle` 在实例创建后才赋值，所以用 getHandle 惰性读取。
 */
export function createMethodContent(mode: Mode, getHandle: () => DialogRequestHandle) {
  return () => (
    <div class="grid gap-3">
      <p>
        {mode === 'update'
          ? '更新标题、正文和确定按钮。'
          : mode === 'destroy'
            ? '点击按钮销毁当前实例。'
            : '当前同时打开两个弹窗，点击按钮全部销毁。'}
      </p>
      <div class="flex flex-wrap gap-2">
        {mode === 'update'
          ? [
              <Button
                onClick={() =>
                  getHandle().update({
                    title: '更新后的标题',
                    content: '正文和确定按钮已更新。',
                    okBtnProps: { content: '完成' },
                  })
                }
              >
                对象更新
              </Button>,
              <Button
                onClick={() =>
                  getHandle().update((previous) => ({
                    title:
                      (typeof previous.title === 'string' ? previous.title : '实例') +
                      '（函数更新）',
                    content: '通过前一次配置更新完成。',
                    okBtnProps: { ...previous.okBtnProps, content: '完成' },
                  }))
                }
              >
                函数更新
              </Button>,
            ]
          : null}
        <Button onClick={() => (mode === 'destroyAll' ? Dialog.destroyAll() : getHandle().destroy())}>
          {mode === 'destroyAll' ? '销毁全部' : '销毁当前'}
        </Button>
      </div>
    </div>
  )
}
