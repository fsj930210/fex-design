---
name: ui-examples
description: Write the five-framework UI examples by copying each Primitive example and replacing only the component composition with the UI shortcut, preserving every other detail.
---

# UI examples

Use when writing or revising UI examples. This is one stage of the component delivery process and can be invoked on its own.

Assumes UI code is implemented and the corresponding Primitive examples exist. If not, run `ui-code` and `primitive-examples` first. UI examples are not a from-scratch rewrite of the scenario.

## Required reading (do not skip)

1. `docs/conventions/component-contract.md` — the UI/Primitive Demo consistency contract (§4 Demo 一致性（五框架）, §5 Demo 一致性（UI / Primitive）)
2. `docs/conventions/docs-pipeline.md` — example directory, scenario order, manifest and preview registration
3. `docs/conventions/frameworks/<target>.md` for all five frameworks
4. The corresponding Primitive example source files

## Steps

1. Start each UI scenario by copying the corresponding Primitive example verbatim.
2. **Replace every component-library component from the Primitive layer with its UI-layer counterpart.** This is the whole point of a UI example: UI is the already-assembled shortcut, Primitive is the parts you assemble by hand. Concretely: a four-piece Primitive composition (`RadioRoot` / `RadioControl` / `RadioIndicator` / `RadioLabel`) becomes the single UI component (`<Radio>` / `<RadioGroup options>`); `<TableRoot><TableHeader>…` plus its `useTable` assembly becomes the single data-driven `<Table columns data>`; `InputRoot`+`InputControl` becomes `<Input>`; `SelectRoot`+`SelectTrigger`+`SelectContent` becomes `<Select options>`; `PaginationRoot`/`PaginationContent`/… becomes `<Pagination>`; and likewise for every other component family. Replace the composition itself, not just the import path.
3. Preserve everything that is **not** a component-library component verbatim: native DOM structure (`<div>` / `<table>` / `<tr>` / `<td>` / `<label>`), text, state variables, event feedback, wrapper markup, class, inline style, spacing utilities, disabled state, direction value, CSS variables and structured-styling assertions. Only the component-library components change layer.
4. Preserve the Primitive example's **structure**, not just its rendered result: keep the same loop shape, the same helper functions, the same number of rendered instances and the same data flow. If the Primitive example maps over an items array, the UI example maps over the same array — do not expand a map into hand-written repetitions. If the Primitive example uses a local state variable for feedback, the UI example keeps the equivalent state.
5. **A UI example must never import from `@fex-design/react/primitive/*`. Every component-library component comes from `@fex-design/react/ui/*`.** This is absolute and covers helpers and hooks too: if a Primitive example calls a hook or imports a part from a primitive entry, the UI example must use the UI entry's shortcut instead. Do not re-export a Primitive example file (`export { Basic } from '@fex-design/react/primitive/kbd/examples/basic'`), and do not fix a missing shortcut by re-exporting the Primitive part from a UI entry — use the UI shortcut that already exists, or add a real UI shortcut. A reader copies UI examples as-is; seeing `primitive/*` in them mixes the two layers and is a bug.
6. If the UI layer genuinely has no shortcut for something a scenario needs, that scenario is not expressible through the UI entry — drop the UI counterpart for that scenario (leave it Primitive-only) rather than importing Primitive or re-exporting a Primitive part from a UI entry. Do not add re-exports of Primitive parts to a UI entry just to make an example compile.
7. Write each framework in that framework's own idiom, following `frameworks/<target>.md`: Vue uses SFC + `<script setup>` with `computed` and template bindings; Solid uses signals, `createMemo` and `<For>` / `<Show>`; Svelte 5 uses runes and `{#each}` with stable keys; Angular uses standalone components with signals and `OnPush`; React uses React 19 APIs and named imports. Do not translate one framework's example into another.
8. Do not create a Primitive counterpart only for coverage; scenarios that are UI-only by nature (e.g. structured styles) may have only a UI example, but where both layers exist they must stay aligned.
9. Sync the shared manifest, API JSON and content docs so the examples are reachable in preview and on the site.

## Exit gate

All five UI examples cover the same scenarios with expected public imports, each matches its Primitive counterpart line by line except that every component-library component is replaced by its UI-layer shortcut (native DOM, state, text, loop shape and helpers stay verbatim), **no UI example contains an import from `@fex-design/react/primitive/*`**, no UI entry has been given a re-export of a Primitive part just to satisfy an example, and each follows its own framework's idioms from `frameworks/<target>.md`. Browser verification is a separate stage (`browser-parity-verification`).
