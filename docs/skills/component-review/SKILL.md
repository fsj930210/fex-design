---
name: component-review
description: Review component changes for cross-framework behavior, visual parity, layer dependency boundaries, API correctness and event-driven implementation quality.
---

# Component review

Use when reviewing existing component code, examples, styles, APIs or framework adapters — including code you did not just write. This is not a delivery stage; it can be invoked on its own at any time.

## Required reading (do not skip)

Read `docs/conventions/README.md` as the governing checklist index, then read the convention files that cover the changed area. Do not rely on another skill having already loaded them; read them directly.

## Review order

Work through these in order. Each item names the convention that defines the rule — read that file for the rule itself rather than relying on a summary here.

1. **Scope the change** — map changed files to core, framework adapters, Primitive/UI components, styles, exports, examples and docs. Read callers and public entry points before judging a local change.
2. **Contract** — `component-contract.md`: five-framework behavior parity, Props/API parity, Demo parity, UI/Primitive boundary, core vs framework split.
3. **Organization** — `code-organization.md`: placement, naming, explicit named exports, brand-prefix gate, layer boundaries, file size, package export grouping.
4. **Behavior and events** — `event-first.md` and `typescript-api.md`: user actions handled in event callbacks, derived values via derived APIs, effects only for external sync; type safety and public API shape.
5. **Visual and style** — `styling.md`: shared style module ownership, `cn` merge, spacing tokens, structured style API, LTR/RTL.
6. **Examples** — all ten targets (five frameworks × Primitive/UI) must run the same scenario with the same operations and use existing project components and styles instead of handwritten substitutes.
7. **Framework idioms** — `frameworks/<target>.md` for each framework in scope: confirm the implementation follows that framework's native patterns rather than a translated React structure.

## Evidence standard

Source review is necessary but not sufficient for a visual-parity claim. Rendered claims require `browser-parity-verification` and are subject to the authorization boundary in `verification.md`. Report source findings and browser-verified findings separately, and state the coverage that is missing.

## Findings

Prioritize concrete defects with file and line references. For each finding state the violated contract, the evidence, the impact, and the smallest fix in the owning layer. Do not approve on type similarity alone or because one framework renders correctly.
