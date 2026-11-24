---
name: component-review
description: Review component changes for cross-framework behavior, visual parity, layer dependency boundaries, API correctness, and event-driven implementation quality.
---

# Component review

Use for code review of components, examples, styles, APIs, or framework adapters.

This skill is standalone. Before reviewing any diff, read the repository-root `AGENTS.md` and treat it as the governing review checklist. Do not assume another skill has supplied its rules.

## Review order

1. Map changed files to core, framework adapters, Primitive/UI components, styles, exports, examples, and docs. Read callers and public entry points before judging a local change.
2. Check the relevant `AGENTS.md` rules directly, including framework-native patterns, named public exports, package export grouping, no branded public names, file-size limits, route/example conventions, and event-first business flows.
3. Check behavior parity across React, Vue, Solid, Svelte, and Angular. Core state, defaults, controlled/uncontrolled behavior, events, keyboard behavior, accessibility, and feedback must match.
4. Check visual parity across Primitive and UI. Compare DOM structure, text, classes, computed styles, spacing, typography, dimensions, states, and interaction. A matching source pattern is insufficient evidence.
5. Enforce imports and types. Primitive can use Primitive and core. UI can use UI only. No deep private imports, old aliases, default exports, or branded public selectors/names.
6. Check examples use existing project components and styles instead of handwritten replacements. Confirm all ten targets have the same scenario and operations.
7. Check event flow. User actions must be handled in the event callback. Flag effects, watchers, or subscriptions that merely react to local state to perform ordinary business logic or duplicate state.

## Findings

Prioritize concrete defects with file and line references. For each finding state the violated contract, evidence from source or rendered behavior, impact, and the smallest owning-layer fix. Separate source findings from browser-verified findings and state missing coverage.

Do not approve based only on type similarity or one framework rendering correctly.
