import { createAttachmentKey } from "svelte/attachments";

/** useSortable 中注册 FLIP motion 目标所需的最小结构。 */
export interface MotionTargetsHost {
  registerMotionTarget: (id: any, element: HTMLElement | null) => void;
}

const motionKey = createAttachmentKey();

/**
 * Svelte 版 `registerMotionTarget`：TableRow / TableHead / TableCell 不暴露 ref，
 * 但 Svelte 5 的 attachment 可以随 props spread 穿过组件落到最终 DOM 元素上。
 */
export function createMotionTargets(host: MotionTargetsHost) {
  const cache = new Map<string, (element: HTMLElement) => () => void>();
  function attachmentFor(id: string) {
    let attachment = cache.get(id);
    if (!attachment) {
      attachment = (element: HTMLElement) => {
        host.registerMotionTarget(id, element);
        return () => host.registerMotionTarget(id, null);
      };
      cache.set(id, attachment);
    }
    return attachment;
  }
  return (id: string) =>
    ({ [motionKey]: attachmentFor(id) }) as unknown as Record<string, never>;
}
