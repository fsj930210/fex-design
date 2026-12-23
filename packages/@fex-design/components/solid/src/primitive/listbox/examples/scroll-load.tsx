import { createSignal, Show, type JSX } from 'solid-js'
import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
} from '@fex-design/solid/primitive/listbox'
import { normalizeListboxOptions } from '@fex-design/core/selection/normalize-options'

const PAGE_SIZE = 20
const TOTAL = 100

function makeOptions(offset: number) {
  const count = Math.min(PAGE_SIZE, TOTAL - offset)
  return Array.from({ length: count }, (_, index) => ({
    value: offset + index,
    label: `项目 ${offset + index + 1}`,
  }))
}

export default function Example() {
  const [options, setOptions] = createSignal(makeOptions(0))
  const [loading, setLoading] = createSignal(false)
  const hasMore = () => options().length < TOTAL

  const handleScroll: JSX.EventHandler<HTMLDivElement, Event> = (event) => {
    if (!hasMore() || loading()) return
    const el = event.currentTarget
    if (el.scrollTop + el.clientHeight < el.scrollHeight - 40) return
    setLoading(true)
    // 模拟请求下一页
    setTimeout(() => {
      setOptions((prev) => [...prev, ...makeOptions(prev.length)])
      setLoading(false)
    }, 400)
  }

  const groups = () => normalizeListboxOptions(options(), { value: 'value', label: 'label' })

  return (
    <div class="grid w-full max-w-md gap-3">
      <div class="max-h-72 overflow-auto" onScroll={handleScroll}>
        <ListboxRoot>
          <ListboxList
            groups={groups()}
            renderItem={(option) => <ListboxItemLabel>{option.label as string}</ListboxItemLabel>}
          />
        </ListboxRoot>
        <Show when={loading()}>
          <p class="py-2 text-center text-sm text-muted-foreground">加载中…</p>
        </Show>
        <Show when={!hasMore()}>
          <p class="py-2 text-center text-sm text-muted-foreground">已加载全部 {TOTAL} 项</p>
        </Show>
      </div>
    </div>
  )
}
