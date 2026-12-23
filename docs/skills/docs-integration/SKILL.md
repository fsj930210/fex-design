---
name: docs-integration
description: Integrate a Fex Design component into the documentation system — API JSON, content MDX, sidebar, example directory, preview manifest, source-display pipeline, and self-review the rendered integration.
---

# Documentation integration

Use when wiring a component into the existing documentation system, or when reviewing that integration. This is one stage of the component delivery process and can be invoked on its own.

Assumes component implementation and examples are ready. If not, finish the relevant code and example stages first.

## Required reading (do not skip)

1. `docs/conventions/docs-pipeline.md` — API/content/manifest files, preview registration, source-display pipeline, fixed ports
2. `docs/conventions/component-contract.md` — API consistency and coverage record
3. `docs/example-conventions.md` — scenario order
4. An existing component with the same shape (Input / Dropdown / Select) as the format reference

## Steps

1. Connect the component to API documentation, sidebar, documentation directory, example directory, preview manifest and source-display pipeline. Reuse the repository's actual extraction and registration paths so displayed source matches the running code.
2. Keep documentation order: 1. basic usage; 2. each feature/interaction scenario in functional order; 3. LTR/RTL comparison; 4. CSS variables; 5. structured styles. Every entry uses a real runnable example — no placeholders or unbacked snippets.
3. LTR and RTL must be one paired comparison with identical content, props, data, controls, actions and feedback; change only the direction context/attribute. Verify layout, alignment, icon placement, navigation order and text flow in both directions.
4. For composed components, document the composed public surface and link to child docs; do not repeat child props in the parent API table. For non-composed components, document the component's own public props.
5. Primitive docs never have a structured-styles section; UI docs always have a real structured-styles example backed by the public UI API.
6. Sync example source, shared manifest, API JSON and MDX content together. Register the preview scenarios. Do not hand-edit generated artifacts.
7. Self-review the rendered pages: full navigation path, API tables, example list, framework tabs, Primitive/UI split, links to composed children, CSS variables, required UI structured-styles section, and the paired LTR/RTL example. Compare directly with existing Dropdown, Select and Input docs. Reject essays, implementation detail, internal composition descriptions or sections absent from the established format.

## Exit gate

The component is reachable from the sidebar and documentation directory, every listed example is real and runnable, the required order is correct, composed APIs do not leak child props, and the API/source display matches the public implementation.

## Human checkpoint

Show the documentation navigation and page structure to the user. Fix every issue the user reports and repeat the review until the user explicitly accepts it.
