---
name: primitive-code
description: Implement and self-review the Primitive layer of a Fex Design component — core logic first, then all five framework adapters and public entries.
---

# Primitive implementation

Use when implementing or revising Primitive code. This is one stage of the component delivery process and can be invoked on its own.

Assumes the Primitive documentation is finalized. If it is not, run `primitive-docs` first or reconcile the contract inline before coding.

## Required reading (do not skip)

1. `docs/conventions/component-contract.md` — behavior parity, core/framework split, layer boundaries
2. `docs/conventions/code-organization.md` — naming, exports, file size, logic layers
3. `docs/conventions/event-first.md`, `typescript-api.md`, `styling.md`
4. `docs/conventions/frameworks/<target>.md` for all five frameworks
5. `docs/conventions/component-contract.md` 的「一致」与「Props / API 一致」两节，作为跨框架源码级 parity 的判定依据

## Steps

1. Implement core logic first when behavior is shared, then expose it through each framework's native Primitive adapter and public entry point. Keep state in core or the framework adapter; never duplicate it.
2. Use only Primitive components and permitted core types. Do not import UI into Primitive. Add default Primitive styles and the framework-specific reusable logic the contract requires, placed in the correct framework public directory.
3. Follow framework idioms — do not translate React patterns into other frameworks. Use event handlers for user actions, derived APIs for derived values, effects only for external synchronization.
4. Keep component files below the repository size limit by splitting logical units, not by creating generic indirection.
5. Self-review across all five frameworks: trace state, events, controlled/uncontrolled behavior, keyboard and accessibility behavior, imports, types, exports, styles and lifecycle boundaries. Check duplicated state, listener-driven business logic, React patterns copied into other frameworks, branded public names, private deep imports and mismatched DOM structure.

## Exit gate

All five Primitive implementations expose the documented contract, public exports are explicit, and changed files comply with the conventions. Blocking findings from the self-review are fixed. Report source evidence separately from anything not yet browser verified.

This stage does not include examples or browser verification. Use `primitive-examples` and `browser-parity-verification` for those.
