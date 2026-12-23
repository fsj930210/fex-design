---
name: primitive-docs
description: Write and self-review the canonical Primitive API documentation for a Fex Design component across both language files, documenting only the public API.
---

# Primitive documentation

Use when writing or revising the Primitive API documentation. This is one stage of the component delivery process and can be invoked on its own.

Assumes a scenario matrix from `component-plan`. If none exists, run that stage first or reconstruct the matrix inline.

## Required reading (do not skip)

1. `docs/conventions/docs-pipeline.md` — doc language rules and file layout
2. `docs/conventions/component-contract.md` — the public API contract
3. `docs/conventions/typescript-api.md` — public API rules
4. The nearest existing Primitive docs — Input for non-composed components, Dropdown or Select for composed ones

## Steps

1. Define one canonical Primitive API document by copying the structure and level of detail of the closest existing component.
2. Keep both language files: `<component>.md` (default) and `<component>.zh-CN.md`. Do not add "中文文档" / "English Documentation" to titles. Both files cover the same public components, props/inputs, slots/snippets/content projection, native attribute passthrough, ref/element and example capabilities. Keep code identifiers, type names, literals, import paths and framework syntax verbatim; all descriptive prose uses the file's language without mixing.
3. Document only the actual public API supported by the existing format: props, events, methods, exposed types, CSS variables and real usage examples.
4. Do not write design rationale, implementation detail, internal state, adapter detail, speculative guidance, or anything the neighboring component docs do not normally document. Do not include UI-only dependencies or types.
5. Self-review against `AGENTS.md`-referenced conventions, existing core APIs, package exports and neighboring docs: naming, controlled/uncontrolled behavior, event payloads, keyboard, accessibility, composition, styles, CSS variables, and whether every documented API can be implemented without UI imports.

## Exit gate

The two language documents match the existing format and level of detail, contain only public API information, and have no UI-only dependency or type. All blocking findings from the self-review are fixed.

## Human checkpoint

Show the changed Primitive documentation and summarize decisions affecting API, behavior, structure and examples. Stop and let the user inspect. Continue only after the user explicitly accepts it.
