import { createSignal, createMemo, Show } from 'solid-js'
import { ChevronRightIcon } from '@fex-design/solid/icons/chevron'
import { Tree } from '@fex-design/solid/ui/tree'
import { Input } from '@fex-design/solid/ui/input'
import { cn } from '@fex-design/utils'
import {
  filterTreeDemoData,
  getTreeSearchExpandedKeys,
  splitTreeSearchTitle,
} from './_data/tree-search-demo'
export default function Example() {
  const [keyword, setKeyword] = createSignal('')

  const [expandedKeys, setExpandedKeys] = createSignal<readonly (string | number)[]>([])
  const search = (value: string) => {
    setKeyword(value)
    setExpandedKeys(getTreeSearchExpandedKeys(value))
  }
  const treeProps = createMemo(() => ({
    treeData: filterTreeDemoData(keyword()),
    expandedKeys: expandedKeys(),
    onExpand: setExpandedKeys,
  }))
  const title = (text: string) => {
    const parts = createMemo(() => splitTreeSearchTitle(text, keyword()))
    return (
      <span class="inline-flex min-w-0 w-max max-w-full items-center truncate rounded-md px-2 py-1 text-sm transition-colors hover:bg-muted-background">
        {parts().before}
        <Show when={parts().match}>
          <mark class="rounded-sm bg-warning/20 px-0.5 text-inherit">{parts().match}</mark>
        </Show>
        {parts().after}
      </span>
    )
  }
  return (
    <div class="grid w-full gap-space-sm">
      <Input
        value={keyword()}
        onValueChange={search}
        placeholder="Search tree"
        aria-label="Search tree"
      />
      <div class="max-h-64 overflow-y-auto">
        <Tree
          {...treeProps()}
          renderItem={(item, tree) => (
            <>
              {item.isLeaf ? (
                <span aria-hidden="true" class="size-5 shrink-0" />
              ) : (
                <button
                  type="button"
                  class="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
                  aria-expanded={expandedKeys().includes(item.key)}
                  aria-label={'展开或收起 ' + String(item.data.title)}
                  onClick={(event) => {
                    event.stopPropagation()
                    tree
                      .getFeature<{ toggle(key: string | number): void }>('expansion')
                      ?.toggle(item.key)
                  }}
                >
                  <ChevronRightIcon
                    class={cn(
                      'size-4 transition-transform',
                      expandedKeys().includes(item.key) && 'rotate-90',
                    )}
                  />
                </button>
              )}
              {title(String(item.data.title))}
            </>
          )}
        />
      </div>
    </div>
  )
}
