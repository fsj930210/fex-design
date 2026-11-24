---
name: browser-parity-verification
description: Verify component examples across five frameworks and Primitive/UI with repeatable browser actions, DOM inspection, computed-style comparison, and accessibility checks.
---

# Browser parity verification

Use after implementing or reviewing a component when rendered parity is part of the acceptance criteria.

This skill is standalone. Read the repository-root `AGENTS.md` and the component's existing preview and example conventions before opening the browser. Apply the repository's framework, import, naming, and scenario rules during verification.

## Coverage

- Identify the ten targets from the component's preview manifest or routes. Use the same viewport, zoom, initial data, and theme.
- Capture the initial DOM and computed styles for each visible region. Check element roles, labels, text, order, classes, spacing, font, dimensions, borders, colors, and focus indicators.
- Execute the same scenario matrix in the same order. Include keyboard and pointer paths, controlled updates, disabled/error/loading states, reset or cancel paths, and boundary values when applicable.
- Record event-visible feedback and accessibility state such as `aria-*`, focus location, and disabled semantics.

## Diagnosis

When a mismatch appears, trace it through rendered DOM, event target, state snapshot, core controller, framework adapter, and style source before editing. Fix the shared owner when evidence shows a shared cause. Do not patch a screenshot symptom with a framework-specific override.

## Result

Report each target as checked, unavailable, or failed. Include the exact state and action that differs, evidence observed in the browser, and whether the fix was rechecked across the affected targets. Browser inspection is required for a parity claim. Source review alone is not sufficient.
