---
name: ui-code
description: Implement and self-review the UI layer of a Fex Design component as a composition of Primitive parts, matching the Primitive DOM and behavior without reimplementing it.
---

# UI implementation

Use when implementing or revising UI code. This is one stage of the component delivery process and can be invoked on its own.

Assumes the UI documentation is finalized. If not, run `ui-docs` first. The UI layer is a shortcut composition of Primitive: it is not a rewrite and not a re-export.

## Required reading (do not skip)

1. `docs/conventions/component-contract.md` — UI/Primitive boundary (including §5.1「UI 层的实现边界」), behavior parity, core/framework split
2. `docs/conventions/code-organization.md` — layer boundaries, component-family entry points, dependency direction
3. `docs/conventions/styling.md` — shared styles, structured styles API
4. `docs/conventions/event-first.md`, `typescript-api.md`
5. `docs/conventions/frameworks/<target>.md` for all five frameworks

## Steps

1. Implement UI by composing Primitive parts across all five frameworks. **Importing Primitive is the correct way to build UI** — import parts from the Primitive public entry point of the same component family, never from Primitive private files or internal contexts.
2. **Never author your own DOM.** Judge equivalence by rendered result, not name similarity: if Primitive renders `AlertTitle` as `div[data-slot="alert-title"]`, UI must not hand-write that `<div>` — compose `AlertTitle`, or expose a UI prop such as `title` / `description` and let the UI component compose the Primitive part internally.
3. If composing Primitive cannot satisfy the requirement, **Primitive is missing that part** — add the part to Primitive and compose it from UI. Never invent a substitute inside UI.
4. **Whether UI may re-export Primitive depends on whether that Primitive component has its own composition logic.** If the Primitive component has no independent logic (pure styled rendering, no state, no interaction protocol — e.g. `AspectRatio`, `Separator`, `Kbd`), a plain `export { X } from '@fex-design/<fw>/primitive/<component>'` in the UI entry is correct and complete. If the Primitive component does have real logic (state machine, keyboard navigation, selection model, overlay protocol, controlled/uncontrolled), UI must build its own shortcut composition over the Primitive parts — a bare re-export would leave the user assembling Primitive parts by hand, which is not what the UI layer is for.
5. Reuse shared core behavior through the approved UI adapter or existing UI logic boundary — do not add a duplicate state store, parser, validator or request flow.
6. Match the Primitive DOM structure and visual contract. Default styles come from the same shared style module as Primitive; do not maintain separate UI styles or use example-only CSS to hide differences.
7. Keep user class/style merging explicit via `cn` and the structured styles API. Do not add flat `headerClassName`-style props; use structured object APIs.
8. Add no business logic, request, permission check or extra state to the wrapper. The only permitted extra behavior is composition glue: mapping UI props to Primitive props, forwarding event callbacks, merging class/style, and selecting built-in icons. Any real capability (controlled/uncontrolled, keyboard navigation, focus management, selection model, overlay protocol, complex ARIA) belongs to Primitive or core.
9. **UI must not create an application root.** If the component needs an imperative/static API that renders outside the declarative tree (`alert()`, `confirm()`, `destroyAll()` and similar handle-returning calls), the logic belongs in core (framework-agnostic, e.g. `createDialogRequest` built on a core store) and the render host belongs to the framework adapter layer (React `createRoot`, Solid `render`, Vue `createApp`, Angular `ApplicationRef`), not to the UI layer.
10. Follow each framework's own idioms — a React implementation must not be translated into Vue, Solid, Svelte or Angular structure. Use event handlers for user actions, derived APIs for derived values, effects only for external synchronization.
11. Self-review all five implementations against Primitive: part reuse and absence of self-authored DOM, re-export justified by the Primitive component's own complexity, no application-root creation, public API, state ownership, event flow, accessibility, keyboard, DOM structure, styles, dimensions, typography, spacing, framework idioms and existing component reuse. Reject code that merely looks similar in one framework or uses handwritten controls where project components exist.

## Exit gate

All five UI implementations compose Primitive parts, contain no self-authored DOM and no new business logic, create no application root, expose the UI documentation, and pass import, type, export, naming and brand-prefix checks. Any plain re-export is justified by the Primitive component having no independent logic. Blocking findings from the self-review are fixed.

Note the layer boundary: the "UI examples must not import Primitive directly" rule belongs to `ui-examples`, not to this stage. This stage may and must import Primitive.

This stage does not include examples or browser verification. Use `ui-examples` and `browser-parity-verification` for those.
