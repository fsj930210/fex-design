import { createSignal, createMemo, createEffect, Show } from 'solid-js'
import type { Framework } from './types'
import { componentApis } from './data'
import { usageSnippets } from './usage-snippets'
import { getFormUsage } from './form-usage'
import { CodeBlock } from './code-block'

export function Usage(props: {
  slug: string
  framework: Framework
  layer?: 'primitive' | 'ui'
  onLayerChange?: (layer: 'primitive' | 'ui') => void
}) {
  const [copiedImport, setCopiedImport] = createSignal(false)
  const [copiedSnippet, setCopiedSnippet] = createSignal(false)
  const [layer, setLayer] = createSignal<'ui' | 'primitive'>(props.layer ?? 'ui')

  createEffect(() => {
    if (props.layer) {
      setLayer(props.layer)
    }
  })

  const handleLayerChange = (newLayer: 'ui' | 'primitive') => {
    setLayer(newLayer)
    props.onLayerChange?.(newLayer)
  }

  const currentSnippet = createMemo(() => {
    const l = layer()
    if (props.slug === 'dropdown') {
      if (l === 'ui') {
        const family = `@fex-design/${props.framework}`
        const imports = `import { Dropdown } from '${family}/ui/dropdown'`
        const examples: Record<Framework, string> = {
          react: `<Dropdown items={[{ value: "rename", label: "重命名" }]}>操作</Dropdown>`,
          vue: `<Dropdown :items="items">操作</Dropdown>`,
          solid: `<Dropdown items={[{ value: "rename", label: "重命名" }]}>\n  操作\n</Dropdown>`,
          svelte: `<Dropdown {items}>操作</Dropdown>`,
          angular: `<div dropdown [items]="items">操作</div>`,
        }
        return { import: imports, code: examples[props.framework] }
      }
      const family = `@fex-design/${props.framework}/primitive`
      const imports = `import { DropdownRoot, DropdownTrigger, DropdownPortal, DropdownContent } from '${family}/dropdown'\nimport { MenuItem } from '${family}/menu'`
      const examples: Record<Framework, string> = {
        react: `<DropdownRoot>\n  <DropdownTrigger>{(props) => <button {...props}>操作</button>}</DropdownTrigger>\n  <DropdownPortal><DropdownContent><MenuItem value="rename">重命名</MenuItem></DropdownContent></DropdownPortal>\n</DropdownRoot>`,
        vue: `<DropdownRoot>\n  <DropdownTrigger v-slot="trigger"><button v-bind="trigger.props" :ref="trigger.ref">操作</button></DropdownTrigger>\n  <DropdownPortal><DropdownContent><MenuItem value="rename">重命名</MenuItem></DropdownContent></DropdownPortal>\n</DropdownRoot>`,
        solid: `<DropdownRoot>\n  <DropdownTrigger>{(slot) => <button {...slot.props} ref={slot.ref}>操作</button>}</DropdownTrigger>\n  <DropdownPortal><DropdownContent><MenuItem value="rename">重命名</MenuItem></DropdownContent></DropdownPortal>\n</DropdownRoot>`,
        svelte: `<DropdownRoot>\n  <DropdownTrigger>{#snippet children({ action, props })}<button use:action {...props}>操作</button>{/snippet}</DropdownTrigger>\n  <DropdownPortal><DropdownContent><MenuItem value="rename">重命名</MenuItem></DropdownContent></DropdownPortal>\n</DropdownRoot>`,
        angular: `<div dropdownRoot>\n  <button dropdownTrigger>操作</button>\n  <ng-template dropdownPortal><div dropdownContent><button menuItem value="rename">重命名</button></div></ng-template>\n</div>`,
      }
      return { import: imports, code: examples[props.framework] }
    }
    if (props.slug === 'context-menu') {
      if (l === 'ui') {
        const family = `@fex-design/${props.framework}`
        const imports = `import { ContextMenu } from '${family}/ui/context-menu'`
        const examples: Record<Framework, string> = {
          react: `<ContextMenu items={[{ value: "rename", label: "重命名" }]}>右键打开菜单</ContextMenu>`,
          vue: `<ContextMenu :items="items">右键打开菜单</ContextMenu>`,
          solid: `<ContextMenu items={[{ value: "rename", label: "重命名" }]}>右键打开菜单</ContextMenu>`,
          svelte: `<ContextMenu {items}>右键打开菜单</ContextMenu>`,
          angular: `<div contextMenu [items]="items">右键打开菜单</div>`,
        }
        return { import: imports, code: examples[props.framework] }
      }
      const family = `@fex-design/${props.framework}`
      const imports = `import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '${family}/primitive/context-menu'\nimport { MenuItem } from '${family}/primitive/menu'`
      const examples: Record<Framework, string> = {
        react: `<ContextMenuRoot>\n  <ContextMenuTrigger>{(props) => <button {...props}>右键打开菜单</button>}</ContextMenuTrigger>\n  <ContextMenuContent><MenuItem value="rename">重命名</MenuItem></ContextMenuContent>\n</ContextMenuRoot>`,
        vue: `<ContextMenuRoot>\n  <ContextMenuTrigger v-slot="trigger"><button v-bind="trigger.props" :ref="trigger.ref">右键打开菜单</button></ContextMenuTrigger>\n  <ContextMenuContent><MenuItem value="rename">重命名</MenuItem></ContextMenuContent>\n</ContextMenuRoot>`,
        solid: `<ContextMenuRoot>\n  <ContextMenuTrigger>{(slot) => <button {...slot.props} ref={slot.ref}>右键打开菜单</button>}</ContextMenuTrigger>\n  <ContextMenuContent><MenuItem value="rename">重命名</MenuItem></ContextMenuContent>\n</ContextMenuRoot>`,
        svelte: `<ContextMenuRoot>\n  <ContextMenuTrigger>{#snippet children(trigger)}<button use:trigger.action {...trigger.props}>右键打开菜单</button>{/snippet}</ContextMenuTrigger>\n  <ContextMenuContent><MenuItem value="rename">重命名</MenuItem></ContextMenuContent>\n</ContextMenuRoot>`,
        angular: `<div contextMenuRoot>\n  <button contextMenuTrigger>右键打开菜单</button>\n  <div contextMenuContent><button menuItem value="rename">重命名</button></div>\n</div>`,
      }
      return { import: imports, code: examples[props.framework] }
    }
    if (props.slug === 'form') return getFormUsage(props.framework, l)
    if (props.slug === 'sortable') {
      const snippets: Record<Framework, { import: string; code: string }> = {
        react: {
          import:
            "import { useState } from 'react'\nimport { SortableRoot, SortableItem, SortableOverlay } from '@fex-design/react/primitive/sortable'",
          code: `const [items, setItems] = useState(['design', 'build', 'docs'])
<SortableRoot items={items} onChange={setItems}>
  {({ items }) => (
    <>
      {items.map((id) => <SortableItem key={id} id={id}>{id}</SortableItem>)}
      <SortableOverlay>{({ activeId }) => activeId}</SortableOverlay>
    </>
  )}
</SortableRoot>`,
        },
        vue: {
          import:
            "import { ref } from 'vue'\nimport { SortableRoot, SortableItem, SortableOverlay } from '@fex-design/vue/primitive/sortable'",
          code: `const items = ref(['design', 'build', 'docs'])
<SortableRoot :items="items" @change="items = $event">
  <template #default="{ items: previewItems }">
    <SortableItem v-for="id in previewItems" :key="id" :id="id">{{ id }}</SortableItem>
  </template>
  <SortableOverlay v-slot="{ activeId }">{{ activeId }}</SortableOverlay>
</SortableRoot>`,
        },
        solid: {
          import:
            "import { createSignal, For } from 'solid-js'\nimport { SortableRoot, SortableItem, SortableOverlay } from '@fex-design/solid/primitive/sortable'",
          code: `const [items, setItems] = createSignal(['design', 'build', 'docs'])
<SortableRoot items={items()} onChange={setItems}>
  {(state) => (
    <>
      <For each={state.items}>{(id) => <SortableItem id={id}>{id}</SortableItem>}</For>
      <SortableOverlay>{({ activeId }) => activeId}</SortableOverlay>
    </>
  )}
</SortableRoot>`,
        },
        svelte: {
          import:
            "import { SortableRoot, SortableItem, SortableOverlay } from '@fex-design/svelte/primitive/sortable'",
          code: `let items = $state(['design', 'build', 'docs'])
<SortableRoot {items} onChange={(next) => (items = next)}>
  {#snippet children({ items: previewItems })}
    {#each previewItems as id (id)}
      <SortableItem {id}>{id}</SortableItem>
    {/each}
    <SortableOverlay>
      {#snippet children({ activeId })}{activeId}{/snippet}
    </SortableOverlay>
  {/snippet}
</SortableRoot>`,
        },
        angular: {
          import:
            "import { Component, signal } from '@angular/core'\nimport { Sortable, SortableItem, SortableOverlay } from '@fex-design/angular/primitive/sortable'",
          code: `items = signal(['design', 'build', 'docs'])
<div sortable #root="sortable" [items]="items()" (itemsChange)="items.set($event)">
  @for (id of root.previewItemsOf(); track id) {
    <div [sortableItem]="id">{{ id }}</div>
  }
  <div sortableOverlay>{{ root.snapshot().activeId }}</div>
</div>`,
        },
      }
      return snippets[props.framework]
    }
    if (props.slug === 'dialog' && props.framework !== 'react') {
      const snippets = {
        vue: {
          ui: {
            import:
              "import { ref } from 'vue'\nimport { Button } from '@fex-design/vue/ui/button'\nimport { Dialog } from '@fex-design/vue/ui/dialog'",
            code: `const open = ref(false)\n<template>\n  <Button @click="open = true">打开 Dialog</Button>\n  <Dialog v-model:open="open" title="基础 Dialog">\n    这是 Dialog 内容。\n  </Dialog>\n</template>`,
          },
          primitive: {
            import:
              "import { ref } from 'vue'\nimport { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogClose } from '@fex-design/vue/primitive/dialog'",
            code: `<DialogRoot v-model:open="open">\n  <DialogPortal><DialogOverlay /><DialogContent>\n    <DialogHeader><DialogTitle>基础 Dialog</DialogTitle><DialogClose /></DialogHeader>\n    <DialogBody>这是 Dialog 内容。</DialogBody>\n    <DialogFooter><DialogClose>取消</DialogClose><button>确定</button></DialogFooter>\n  </DialogContent></DialogPortal>\n</DialogRoot>`,
          },
        },
        solid: {
          ui: {
            import:
              "import { createSignal } from 'solid-js'\nimport { Button } from '@fex-design/solid/ui/button'\nimport { Dialog } from '@fex-design/solid/ui/dialog'",
            code: `const [open, setOpen] = createSignal(false)\n<Button onClick={() => setOpen(true)}>打开 Dialog</Button>\n<Dialog open={open()} onOpenChange={setOpen} title="基础 Dialog">这是 Dialog 内容。</Dialog>`,
          },
          primitive: {
            import:
              "import { createSignal } from 'solid-js'\nimport { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogClose } from '@fex-design/solid/primitive/dialog'",
            code: `const [open, setOpen] = createSignal(false)\n<DialogRoot open={open()} onOpenChange={setOpen}>...</DialogRoot>`,
          },
        },
        svelte: {
          ui: {
            import:
              "import { Button } from '@fex-design/svelte/ui/button'\nimport { Dialog } from '@fex-design/svelte/ui/dialog'",
            code: `let open = $state(false)\n<Button onclick={() => open = true}>打开 Dialog</Button>\n<Dialog bind:open title="基础 Dialog">这是 Dialog 内容。</Dialog>`,
          },
          primitive: {
            import:
              "import { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogClose } from '@fex-design/svelte/primitive/dialog'",
            code: `let open = $state(false)\n<DialogRoot {open} onOpenChange={(value) => open = value}>...</DialogRoot>`,
          },
        },
        angular: {
          ui: {
            import:
              "import { Component, signal } from '@angular/core'\nimport { Button } from '@fex-design/angular/ui/button'\nimport { Dialog } from '@fex-design/angular/ui/dialog'",
            code: `open = signal(false)\n<button button (click)="open.set(true)">打开 Dialog</button>\n<div dialog [open]="open()" (openChange)="open.set($event)">...</div>`,
          },
          primitive: {
            import:
              "import { Component, signal } from '@angular/core'\nimport { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogClose } from '@fex-design/angular/primitive/dialog'",
            code: `open = signal(false)\n<div dialogRoot [open]="open()" (openChange)="open.set($event)">...</div>`,
          },
        },
      } as const
      return snippets[props.framework as keyof typeof snippets][l]
    }
    // 只写了 Primitive 的组件（Table 等）在 UI 形态下也复用同一份片段，不回落成占位代码。
    const item = usageSnippets[props.slug]?.[l] ?? usageSnippets[props.slug]?.primitive
    if (item) return item

    const api = componentApis[props.slug]?.[l] ?? componentApis[props.slug]?.primitive
    const name = api?.name ?? 'Component'
    // 回落到组件真实入口，至少保证 import 路径可以复制即用。
    return {
      import: `import { ${name} } from '@fex-design/${props.framework}/${l}/${props.slug}'`,
      code: `<${name} />`,
    }
  })

  const copyImport = () => {
    navigator.clipboard.writeText(currentSnippet().import)
    setCopiedImport(true)
    setTimeout(() => setCopiedImport(false), 2000)
  }

  const copyUsage = () => {
    navigator.clipboard.writeText(currentSnippet().code)
    setCopiedSnippet(true)
    setTimeout(() => setCopiedSnippet(false), 2000)
  }

  return (
    <section class="mt-8 mb-10 border-b border-border pb-10">
      <div class="mb-4">
        <h2 id="usage" class="text-xl font-bold tracking-tight text-foreground">
          使用方式
        </h2>
        <p class="mt-1 text-xs text-muted-foreground">
          安装完成后，在业务代码中导入组件并直接调用：
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2">
          <span class="text-xs font-medium text-muted-foreground">组件形态:</span>
          <div class="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
            <Show when={componentApis[props.slug]?.ui}>
              <button
                type="button"
                class={`rounded-md px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                  layer() === 'ui'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => handleLayerChange('ui')}
              >
                UI (开箱即用)
              </button>
            </Show>
            <button
              type="button"
              class={`rounded-md px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                layer() === 'primitive'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => handleLayerChange('primitive')}
            >
              Primitive (解构拼装)
            </button>
          </div>
        </div>
        <span class="text-xs text-muted-foreground">
          {layer() === 'ui'
            ? '开箱即用高阶封装，内置完整场景样式与交互行为'
            : '包含默认基础样式（支持自由覆盖），解构为原子部件树便于深度定制'}
        </span>
      </div>

      <div class="space-y-4">
        {/* Step 1: Import */}
        <div class="overflow-hidden rounded-lg border border-border bg-background text-foreground shadow-sm">
          <div class="flex items-center justify-between border-b border-border bg-muted-background px-3 py-2 text-xs">
            <span class="text-muted-foreground font-mono text-[11px]">1. 引入组件</span>
            <button
              type="button"
              class="rounded border border-border bg-background px-2 py-0.5 text-xs text-secondary-foreground hover:bg-hover-background hover:text-foreground cursor-pointer transition-colors"
              onClick={copyImport}
            >
              {copiedImport() ? '已复制' : '复制'}
            </button>
          </div>
          <div class="p-3 font-mono text-xs overflow-x-auto">
            <CodeBlock code={currentSnippet().import} language="ts" />
          </div>
        </div>

        {/* Step 2: Code Snippet */}
        <div class="overflow-hidden rounded-lg border border-border bg-background text-foreground shadow-sm">
          <div class="flex items-center justify-between border-b border-border bg-muted-background px-3 py-2 text-xs">
            <span class="text-muted-foreground font-mono text-[11px]">2. 基础调用</span>
            <button
              type="button"
              class="rounded border border-border bg-background px-2 py-0.5 text-xs text-secondary-foreground hover:bg-hover-background hover:text-foreground cursor-pointer transition-colors"
              onClick={copyUsage}
            >
              {copiedSnippet() ? '已复制' : '复制'}
            </button>
          </div>
          <div class="p-3 font-mono text-xs overflow-x-auto">
            <CodeBlock code={currentSnippet().code} />
          </div>
        </div>
      </div>
    </section>
  )
}
