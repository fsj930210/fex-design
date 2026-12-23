---
name: component-plan
description: Plan a new Fex Design component before writing anything — inspect existing implementations, define the shared scenario matrix across five frameworks and Primitive/UI, and identify the ten preview targets.
---

# Component plan

Use at the start of a new component, or whenever you need to (re)establish the component contract. This is one stage of the component delivery process and can be invoked on its own. No prerequisite stage is required.

## Required reading (do not skip)

1. `docs/conventions/README.md` — index and conflict resolution order
2. `docs/conventions/component-contract.md` — the contract every later stage must satisfy
3. `docs/conventions/code-organization.md`, `event-first.md`, `styling.md`, `typescript-api.md`, `docs-pipeline.md`
4. `docs/conventions/frameworks/<target>.md` for all five frameworks

## Steps

1. Inspect the nearest existing implementations with the same interaction pattern. Trace core types and logic, framework adapters, Primitive/UI entry points, styles, exports, examples, preview manifests, API docs and content docs.
2. Decide the component shape before coding: composed vs non-composed, which public parts, which layer is in scope, whether a core store is needed. Follow `code-organization.md` and `component-contract.md`.
3. Build one scenario matrix covering inputs, actions, feedback, DOM regions, states, events and expected accessibility behavior. This matrix is reused verbatim by the docs, code, example and integration stages.
4. Identify the ten preview targets (five frameworks × Primitive/UI) from the preview manifest or routes.
5. Write down file ownership: which files each later stage will create or modify, so parallel or out-of-order work stays consistent.

## Exit gate

The contract and file ownership are written down, and no implementation begins with an unverified assumption. Do not write docs, code or examples until this gate passes. If you are resuming at a later stage, confirm an equivalent matrix and file map already exist; if not, do this stage first.
