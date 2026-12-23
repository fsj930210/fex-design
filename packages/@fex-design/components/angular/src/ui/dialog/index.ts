export { Dialog, DialogTrigger } from './dialog'

/**
 * UI 层的命令式弹窗服务直接复用 Primitive 的实现。
 *
 * 命令式能力属于 Primitive 层（组件能力的直接暴露）；UI 层不重复实现渲染宿主，
 * 避免两套 `alert` / `confirm` 共用 core 的全局请求表而互相干扰。
 */
export {
  DialogService,
  type DialogStaticOptions,
  type DialogStaticButtonProps,
  type DialogStaticContent,
  type DialogRequestHandle,
} from '../../primitive/dialog/dialog-service'

export { destroyAllDialogRequests as destroyAll } from '@fex-design/core/dialog/create-dialog-controller'
