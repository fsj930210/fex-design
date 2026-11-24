---
name: cross-framework-parity
description: Define and enforce shared behavior, structure, styling, API, and dependency boundaries for the five framework implementations and their Primitive/UI variants.
---

# Cross-framework parity

Use this skill whenever a component, example, API, or refactor must remain aligned across React, Vue, Solid, Svelte, and Angular, including Primitive and UI layers.

This skill is standalone. Read the repository-root `AGENTS.md` before applying this contract, and use the repository rules as the source of truth if they are stricter or newer.

## Contract

- Treat the five frameworks and both layers as one product contract. Match visible DOM structure, text, spacing, typography, dimensions, colors, states, interaction, accessibility attributes, and responsive behavior.
- Primitive may import its own Primitive components and `@fex-design/core` types and logic. UI may import only UI components and UI-owned types. Never cross-import UI into Primitive or Primitive into UI. Do not bypass public component-family entry points.
- Prefer existing project components, styles, icons, inputs, selects, and utilities. Do not hand-write an equivalent control when the repository already provides it.
- Keep core behavior and state transitions identical. Framework-specific differences are limited to idiomatic lifecycle, reactivity, event, slot, template, and rendering expressions.
- Use event handlers for user-driven flows. Do not add effects, watchers, subscriptions, or derived listeners to chain ordinary business behavior.

## Working method

1. Inspect the component's core, all five framework packages, Primitive/UI entry points, styles, examples, API exports, and existing scenarios before editing.
2. Define one scenario matrix covering inputs, actions, feedback, DOM regions, and expected states. Reuse it in every framework and layer.
3. Implement shared semantics first, then express them using each framework's native patterns. Keep state in core or the framework adapter, never duplicated in UI wrappers.
4. Compare rendered pages in the browser at the same viewport and state. Check computed styles and DOM shape, then exercise the same action sequence in all ten targets.
5. Fix the owning shared layer when a mismatch is common. Keep framework-only changes limited to proven framework constraints.

## Completion gate

Do not declare parity complete until source dependency boundaries and rendered parity both pass. Report any target that could not be opened or compared.
