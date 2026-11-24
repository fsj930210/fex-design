---
name: component-delivery-workflow
description: Run the complete Fex Design component delivery workflow from Primitive documentation through core implementation, reviews, UI implementation, examples, and final five-framework browser verification.
---

# Component delivery workflow

Use this as the orchestration entry point when a component must be delivered end to end. Read the repository-root `AGENTS.md` before starting and apply its current rules throughout every stage. It supports human review checkpoints and may pause for the user to inspect artifacts. It may invoke the related parity, implementation, review, and browser skills at the stage where each is useful. Skills may be used sequentially or together when their scopes are complementary.

## Global contract

- Treat React, Vue, Solid, Svelte, and Angular plus Primitive/UI as one component contract.
- Preserve identical behavior, DOM structure, text, spacing, typography, dimensions, styles, states, feedback, accessibility, keyboard behavior, and interaction. Framework-specific differences are limited to native lifecycle, reactivity, event, slot, template, and rendering syntax.
- Primitive may use Primitive components and `@fex-design/core` types. UI may use UI components and UI-owned types only. Never cross the layer boundary and never bypass public entry points.
- Reuse existing project components, styles, icons, utilities, and controls. Do not hand-write a replacement for an existing library component.
- Use event handlers for user-driven business flow. Effects, watchers, subscriptions, and similar mechanisms are only for external synchronization.
- Preserve AGENTS.md rules on named exports, public names, package exports, file size, framework idioms, route registration, and forbidden branded selectors or component names.

## Required sequence

Execute the stages in order. Each stage has an exit gate. If a gate fails, fix the current stage and repeat its review before moving on. Do not claim completion from source similarity alone. Never silently pass a human review checkpoint. When a stage requires specialized work, load the relevant skill instead of duplicating or weakening its instructions.

### Stage 0. Inspect and plan

Read `AGENTS.md`, the component's nearest existing implementations, core types and logic, all framework adapters, Primitive/UI entry points, styles, exports, preview manifests, API docs, content docs, and existing examples. Build a scenario matrix with inputs, actions, feedback, DOM regions, states, events, and expected accessibility behavior. Identify the ten preview targets.

Exit gate: the contract and file ownership are written down, and no implementation begins with an unverified assumption.

### Stage 1. Write Primitive documentation

Define the Primitive API documentation by copying the structure and level of detail used by the closest existing component, especially Input for non-composed components and Dropdown or Select for composed components. Document only the actual public API such as props, events, methods, exposed types, CSS variables, and real usage examples that the existing documentation format includes. Do not add explanatory essays, design rationale, implementation details, internal state descriptions, adapter details, or speculative guidance. Do not document anything that the repository's existing component docs do not normally document.

Exit gate: the Primitive API matches the existing documentation format and level of detail, contains only public API information, and has no UI-only dependency or type.

Human checkpoint: show the changed Primitive documentation and summarize the decisions that affect API, behavior, structure, and examples. Stop and let the user inspect it. If the user identifies an issue, revise Stage 1 and present it again. Continue only after the user explicitly says the Primitive documentation is acceptable.

### Stage 2. Review Primitive documentation

Review the Primitive documentation against `AGENTS.md`, existing core APIs, package exports, and neighboring component docs. Check naming, controlled/uncontrolled behavior, event payloads, keyboard behavior, accessibility, composition, styles, CSS variables, and whether every documented API can be implemented without UI imports.

Exit gate: record and fix all blocking findings. Do not start Primitive code while the Primitive document contradicts core or the package boundary.

### Stage 3. Implement Primitive code

Implement core logic first when behavior is shared, then expose it through each framework's native Primitive adapter and public entry point. Keep state in core or the framework adapter. Use only Primitive components and permitted core types. Add default Primitive styles and the framework-specific reusable logic required by the contract.

Exit gate: all five Primitive implementations expose the documented contract, public exports are explicit, and changed files comply with `AGENTS.md`.

### Stage 4. Review Primitive code

Review the Primitive implementation across all five frameworks. Trace state, events, controlled/uncontrolled behavior, keyboard and accessibility behavior, imports, types, exports, styles, and lifecycle boundaries. Check for duplicated state, listener-driven business logic, React patterns copied into other frameworks, branded public names, private deep imports, and mismatched DOM structure.

Exit gate: blocking findings are fixed and the Primitive source is ready for examples. Report source evidence separately from anything not yet browser verified.

### Stage 5. Write Primitive examples

Implement the shared Primitive scenario matrix in all five frameworks. Use the Primitive public entry points and existing Primitive controls. Keep the same text, DOM regions, controls, spacing, styles, actions, feedback, and state transitions. Do not use UI components or handwritten substitutes.

Exit gate: all five Primitive examples cover the same scenarios and compile through their normal preview entry points where available.

### Stage 6. Write UI documentation

Document UI using the exact style of the closest existing UI component documentation. List only the UI component's public props, events, methods, exposed types, CSS variables, structured-styles API, and real usage examples supported by the existing documentation format. Do not describe internal composition, Primitive parts, state storage, adapters, rendering details, design rationale, or implementation constraints. UI documentation must not expose a direct core-type dependency or instruct callers to import Primitive components.

Exit gate: UI docs contain only the public UI surface, follow the existing component documentation format, and match the Primitive behavior without creating a second state model.

Human checkpoint: show the changed UI documentation and the Primitive-to-UI composition decisions. Stop for user inspection. Apply every issue the user points out and repeat this checkpoint until the user explicitly accepts the UI documentation.

### Stage 7. Review UI documentation

Check UI docs against `AGENTS.md`, UI package exports, existing UI docs, Primitive composition boundaries, and the shared scenario matrix. Verify that every documented control is an existing UI component and that the documented structure, text, styles, and API can produce the Primitive behavior without leaking Primitive or core imports.

Exit gate: all blocking documentation findings are fixed before UI code begins.

### Stage 8. Implement UI code

Implement UI as a composition of UI public components. UI may not import Primitive components or core types directly. Reuse the shared core behavior through the approved UI adapter or existing UI logic boundary, without adding a duplicate state store, parser, validator, or request flow. Match the Primitive DOM and visual contract.

Exit gate: all five UI implementations expose the UI docs, preserve shared behavior, and pass import, type, export, naming, and AGENTS.md checks.

### Stage 9. Review UI code

Review all five UI implementations and compare them with Primitive. Check the UI-only dependency boundary, public API, state ownership, event flow, accessibility, keyboard behavior, DOM structure, styles, dimensions, typography, spacing, and existing component reuse. Reject code that merely looks similar in one framework or uses handwritten controls where project components exist.

Exit gate: blocking findings are fixed, and the UI source is ready for examples.

### Stage 10. Write UI examples

Implement the same scenario matrix in all five UI examples. Use UI public entry points only. Keep text, DOM, spacing, typography, dimensions, styles, states, interactions, and feedback aligned with Primitive examples. Do not add UI-only behavior that changes the shared contract.

Exit gate: ten targets are represented by matching Primitive and UI scenarios with the expected public imports.

### Stage 11. Integrate the existing documentation system

Connect the component to the existing API documentation, sidebar, documentation directory, example directory, preview manifest, and source-display pipeline. Inspect an existing component with the same shape before editing the documentation data. Reuse the repository's actual extraction and registration paths so displayed source matches the code that runs.

Keep the documentation order exactly as follows:

1. Basic usage
2. Each component feature and interaction scenario in functional order
3. LTR/RTL comparison
4. CSS variables
5. Structured styles

Use real working examples for every entry. Do not add placeholder headings, fake controls, or snippets that are not backed by the actual example implementation. Keep the five framework and Primitive/UI scenario coverage aligned with the shared matrix.

LTR and RTL must be one comparison example, not two unrelated demonstrations. Render the same content, props, data, controls, actions, and feedback in both directions. Change only the direction context or direction attribute required by the implementation. Place the two states together or in directly linked paired views, label them clearly, and verify directional layout, alignment, icon placement, navigation order, spacing, and text flow.

For composed components, document the composed public surface. Do not repeat the props of internal child components in the parent API table. Link to the child component documentation instead. If composition fixes or owns particular child props, omit those fixed child props from the composed component's public API and document the resulting behavior in the composition section. Follow existing composed components such as Dropdown and Select.

For non-composed components, document the component's own public props and APIs using the pattern of existing components such as Input. Keep shared properties in the owning component API and avoid duplicating them as unrelated subcomponents.

Primitive documentation never adds a structured-styles section. Primitive provides composable parts and their base styling, while each public part owns its native class and style extension points where the framework supports them. Do not turn those per-part extension points into a Primitive structured-styles example. The Primitive documentation still includes the required CSS variables section when the component exposes CSS variables.

UI documentation always includes a real structured-styles example. UI exposes one public component while its internal composition is an implementation detail, so UI must provide the public structured styling contract that lets callers customize the rendered regions without importing or knowing the internal Primitive parts. The example must use the actual UI API, show meaningful region-level customization, and match the rendered component. Do not expose internal child props as UI props merely to implement this example.

Review the final navigation order, sidebar registration, API JSON, example registry, source extraction, links, anchors, imports, and rendered documentation pages. Compare the API pages directly with existing Input, Dropdown, and Select docs. Remove explanatory prose, implementation details, internal names, and any API section that is not part of the established format. Check that the docs show the real public imports and do not replace them with private file paths. Confirm that the LTR/RTL entry is a paired comparison with identical scenario inputs and operations. Confirm that Primitive has no structured-styles section and that UI has a real structured-styles section backed by its public component API.

Exit gate: the component is reachable from the sidebar and documentation directory, every listed example is real and runnable, the required order is correct, composed APIs do not leak child props, and the API/source display matches the public implementation.

### Stage 12. Review documentation integration

Use the repository's documentation review conventions and inspect the rendered documentation pages. Check the entire navigation path from sidebar to component page, API tables, example list, framework tabs, Primitive/UI split, links to composed children, CSS variables, and the required UI structured-styles section. Compare the API content directly with existing Dropdown, Select, and Input documentation patterns. Reject explanatory essays, implementation details, internal composition descriptions, speculative API entries, or sections absent from the established component format. Inspect the LTR/RTL example as a comparison and verify that only direction changes between the two sides. Reject any Primitive structured-styles section or UI page that lacks a real structured-styles example.

Human checkpoint: show the documentation navigation and page structure to the user for manual inspection. If the user identifies an ordering, wording, API, link, example, or rendering problem, fix the documentation integration and repeat the review until the user explicitly accepts it.

Exit gate: documentation source review and human inspection both pass.

### Stage 13. Final browser verification

Use the existing preview services and do not start new services unless explicitly requested. Open every available target at the same viewport, theme, zoom, and initial state. Verify the ten targets in the same action order.

Check initial and interactive DOM, computed styles, text, order, classes, spacing, font, dimensions, borders, colors, focus, hover, disabled, error, loading, controlled updates, reset/cancel paths, keyboard behavior, event-visible feedback, and `aria-*` semantics. When a mismatch appears, trace it through DOM, event target, state snapshot, core controller, adapter, and style source before editing. Re-run the affected targets after every fix.

Human browser checkpoint: after Codex records its browser results, hand control to the user for their own inspection. The user may open the same previews, compare targets, and report visual or interaction problems. Treat every user-reported issue as a real failing finding, return to the owning implementation or example stage, fix it, and repeat the relevant source review and browser verification. Do not close the workflow until the user explicitly accepts the final result.

## Completion report

Report the completed stages, human approvals, remaining findings, source checks, and browser results separately. Mark every target as checked, unavailable, or failed. State the exact scenario and action for every mismatch. Do not call the workflow complete when any required stage is skipped, any target is unverified, or a requested human checkpoint has not been accepted.
