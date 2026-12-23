import { useState } from 'react'

import { ChevronRightIcon } from '@fex-design/react/icons/chevron'
import { Input } from '@fex-design/react/ui/input'
import { Tree } from '@fex-design/react/ui/tree'
import { cn } from '@fex-design/utils'
import { filterTreeDemoData, getTreeSearchExpandedKeys } from './_data/tree-search-demo'
import AsyncSearchExample from './async-search'
function highlight(title: string, keyword: string) {
  const index = title.toLowerCase().indexOf(keyword.trim().toLowerCase())
  if (index < 0 || !keyword.trim()) return title
  return (
    <>
      {title.slice(0, index)}
      <mark className="rounded-sm bg-warning/20 px-0.5 text-inherit">
        {title.slice(index, index + keyword.trim().length)}
      </mark>
      {title.slice(index + keyword.trim().length)}
    </>
  )
}
export default function TreeSearchExample() {
  const [value, setValue] = useState('')
  const filteredTree = filterTreeDemoData(value)
  const [expandedKeys, setExpandedKeys] = useState<readonly (string | number)[]>([])
  function search(value: string) {
    setValue(value)
    setExpandedKeys(getTreeSearchExpandedKeys(value))
  }
  return (
    <div className="grid gap-space-lg">
      <section className="grid gap-space-sm">
        <h3 className="font-medium">同步搜索</h3>
        <div className="grid w-full gap-space-sm">
          <Input
            value={value}
            onChange={(event) => search(event.target.value)}
            placeholder="Search tree"
            aria-label="Search tree"
          />
          <div className="max-h-64 overflow-y-auto">
            <Tree
              treeData={filteredTree}
              expandedKeys={expandedKeys}
              onExpand={setExpandedKeys}
              renderItem={(item, tree) => {
                const expanded = expandedKeys.includes(item.key)
                return (
                  <>
                    {item.isLeaf ? (
                      <span aria-hidden="true" className="size-5 shrink-0" />
                    ) : (
                      <button
                        type="button"
                        className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus/50"
                        aria-expanded={expanded}
                        aria-label={'展开或收起 ' + String(item.data.title)}
                        onClick={(event) => {
                          event.stopPropagation()
                          tree
                            .getFeature<{ toggle(key: string | number): void }>('expansion')
                            ?.toggle(item.key)
                        }}
                      >
                        <ChevronRightIcon
                          className={cn('size-4 transition-transform', expanded && 'rotate-90')}
                        />
                      </button>
                    )}
                    <span className="inline-flex min-w-0 w-max max-w-full items-center truncate rounded-md px-2 py-1 text-sm transition-colors hover:bg-muted-background">
                      {highlight(String(item.data.title), value)}
                    </span>
                  </>
                )
              }}
            />
          </div>
        </div>
      </section>
      <section className="grid gap-space-sm">
        <h3 className="font-medium">异步搜索</h3>
        <AsyncSearchExample />
      </section>
    </div>
  )
}
