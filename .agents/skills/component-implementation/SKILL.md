---
name: component-implementation
description: Build a new Fex Design component and its five-framework Primitive/UI examples from the repository contract, with browser verification before completion.
---

# Component implementation

Use for any new component or substantial component rewrite in this repository.

This skill is standalone. Do not require another skill to be loaded. Its first action is to read the repository-root `AGENTS.md` and apply its current rules over this file when they are more specific.

## Before coding

- Read the applicable `AGENTS.md`, inspect the nearest existing component with the same interaction pattern, and trace core types, adapters, styles, exports, examples, and docs.
- Extract the relevant rules from `AGENTS.md` before coding, including public named exports, no branded public names, package export grouping, framework-native implementation patterns, file-size limits, route/example conventions, and the prohibition on unnecessary effects or duplicated state.
- Establish the shared scenario and visual contract before creating files. The contract includes DOM structure, copy, spacing, font, size, states, keyboard behavior, focus, disabled/error behavior, and event payloads.
- Reuse repository components and styles. A library component that exists must be used in examples instead of a handwritten substitute.

## Implementation rules

- Implement core state and transitions once. Framework adapters expose the same inputs, outputs, and logic without retaining duplicate state.
- Primitive imports only Primitive components plus core types. UI imports only UI components and UI-owned types. Shared logic belongs in core or the correct framework adapter, never in a layer-crossing shortcut.
- Preserve framework idioms. Use event handlers for user actions, derived APIs for derived values, and effects only for external synchronization. Follow the existing framework hooks/composables/stores/signals and package exports.
- Keep component files below the repository size limit by splitting logical units, not by creating generic indirection.
- Add matching examples and styles in all five frameworks and both layers. Keep scenario names, controls, text, structure, and feedback aligned.

## Example-only work

When the request is specifically to write examples, use this same skill. Read the component contract and existing examples first, then implement the same scenario in all five frameworks and both layers. Use only the layer's public components and types. Reuse every existing project control, style, icon, spacing token, and interaction that the example needs. Do not create a local substitute because it is shorter.

## Verification

- Use the existing local preview services. Do not start services unless requested or already available.
- Open all ten relevant targets in a browser at the same viewport. Run the same interactions and compare DOM, computed styles, accessibility state, focus, keyboard behavior, and feedback.
- Inspect source imports and public exports for UI/Primitive and type boundary violations. Scan changed files for forbidden branded public names.
- Report implementation checks separately from browser evidence. Do not claim parity where a target was unavailable.
