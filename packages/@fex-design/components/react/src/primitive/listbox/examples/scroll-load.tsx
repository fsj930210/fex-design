import { useState, type UIEvent } from 'react'
import {
  ListboxRoot,
  ListboxList,
  ListboxItemLabel,
} from '@fex-design/react/primitive/listbox'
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
  const [options, setOptions] = useState(() => makeOptions(0))
  const [loading, setLoading] = useState(false)
  const hasMore = options.length < TOTAL

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    if (!hasMore || loading) return
    const el = event.currentTarget
    if (el.scrollTop + el.clientHeight < el.scrollHeight - 40) return
    setLoading(true)
    // 模拟请求下一页
    setTimeout(() => {
      setOptions((prev) => [...prev, ...makeOptions(prev.length)])
      setLoading(false)
    }, 400)
  }

  const groups = normalizeListboxOptions(options, { value: 'value', label: 'label' })

  return (
    <div className="grid w-full max-w-md gap-3">
      <div className="max-h-72 overflow-auto" onScroll={handleScroll}>
        <ListboxRoot>
          <ListboxList
            groups={groups}
            renderItem={(option) => <ListboxItemLabel>{option.data.label}</ListboxItemLabel>}
          />
        </ListboxRoot>
        {loading ? (
          <p className="py-2 text-center text-sm text-muted-foreground">加载中…</p>
        ) : null}
        {!hasMore ? (
          <p className="py-2 text-center text-sm text-muted-foreground">已加载全部 {TOTAL} 项</p>
        ) : null}
      </div>
    </div>
  )
}
