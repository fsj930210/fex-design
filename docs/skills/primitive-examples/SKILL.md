---
name: primitive-examples
description: Write the five-framework Primitive examples for a Fex Design component, applying the shared scenario matrix with Primitive public components only.
---

# Primitive examples

Use when writing or revising Primitive examples. This is one stage of the component delivery process and can be invoked on its own.

Assumes Primitive code is implemented. If not, run `primitive-code` first. Also applies to example-only requests.

## Required reading (do not skip)

1. `docs/conventions/component-contract.md` — the five-framework Demo consistency contract
2. `docs/conventions/docs-pipeline.md` — example directory, scenario order, manifest and preview registration
3. `docs/conventions/styling.md` — Demo Card layout rules (`grid gap-space-xl`)
4. `docs/conventions/frameworks/<target>.md` for all five frameworks
5. `docs/example-conventions.md` — scenario id and order

## Steps

1. Implement the shared scenario matrix from `component-plan` in all five frameworks. Use Primitive public entry points and existing Primitive controls only; never UI components or handwritten substitutes.
2. Keep the same text, DOM regions, controls, spacing, styles, actions, feedback and state transitions across frameworks. Only framework-native syntax, reactive binding, refs, lifecycle and DOM access may differ.
3. Write each framework in that framework's own idiom, following `frameworks/<target>.md`: Vue uses SFC + `<script setup>` with `computed` and template bindings; Solid uses signals, `createMemo` and `<For>` / `<Show>`; Svelte 5 uses runes and `{#each}` with stable keys; Angular uses standalone components with signals and `OnPush`; React uses React 19 APIs and named imports. Do not translate one framework's structure into another — a React example ported line by line into Vue or Solid is a defect, not a port.
4. Cover the component's public props, each variant/size/effect, loading, icon, disabled state and controlled/uncontrolled states — not just a minimal usage.
5. Use the unified `Card` container; the direct parent of multiple example Cards uses `grid gap-space-xl`, never `space-y-*`.
6. Reuse every existing project control, style, icon, spacing token and interaction. Do not create a local substitute because it is shorter.
7. Sync the shared manifest, API JSON and content docs so the examples are actually reachable in preview and on the site.

## Exit gate

All five Primitive examples cover the same scenarios and compile through their normal preview entry points where available. Source imports use public exports only, and each framework's example follows that framework's own idioms from `frameworks/<target>.md` rather than a translated copy of another framework's example. Browser verification is a separate stage (`browser-parity-verification`).
