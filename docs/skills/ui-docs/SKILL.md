---
name: ui-docs
description: Write and self-review the UI API documentation for a Fex Design component in both language files, exposing only the public UI surface without leaking Primitive or core.
---

# UI documentation

Use when writing or revising UI API documentation. This is one stage of the component delivery process and can be invoked on its own.

Assumes the Primitive layer is finalized and the UI composition decision is made. If not, reconcile with `primitive-docs` first.

## Required reading (do not skip)

1. `docs/conventions/docs-pipeline.md` — doc language rules, both language files, chapter order
2. `docs/conventions/component-contract.md` — UI is a shortcut composition of Primitive
3. `docs/conventions/styling.md` — structured styles API
4. `docs/conventions/typescript-api.md` — public API rules
5. The nearest existing UI docs for format and level of detail

## Steps

1. Document UI in the exact style of the closest existing UI component documentation, in both `<component>.md` and `<component>.zh-CN.md` with identical public API coverage.
2. List only the UI component's public props, events, methods, exposed types, CSS variables, structured-styles API and real usage examples supported by the existing format.
3. Do not describe internal composition, Primitive parts, state storage, adapters, rendering details, design rationale or implementation constraints. UI docs must not expose a direct core-type dependency or instruct callers to import Primitive components.
4. Ensure the documented behavior matches the Primitive behavior without creating a second state model. For composed components, document the composed public surface and link to child docs rather than repeating child props.
5. Self-review against conventions, UI package exports, existing UI docs, Primitive composition boundaries and the shared scenario matrix. Verify every documented control is an existing UI component and that documented structure, text, styles and API can produce Primitive behavior without leaking Primitive or core imports.

## Exit gate

UI docs contain only the public UI surface, follow the existing format, and match Primitive behavior without a second state model. All blocking findings from the self-review are fixed.

## Human checkpoint

Show the UI documentation and the Primitive-to-UI composition decisions. Stop for user inspection. Apply every issue raised and repeat until the user explicitly accepts it.
