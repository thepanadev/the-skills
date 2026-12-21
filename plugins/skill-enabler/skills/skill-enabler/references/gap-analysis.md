# Gap Analysis

Use this method after understanding the user's intended outcome and inspecting the target skill.

## Purpose

Find the difference between:
- what the user wants to achieve;
- what the target skill can do;
- what the target skill explains;
- what a domain expert would know to do;
- what is actually available in the user's environment.

## Gap categories

### Explicit
The target skill or its authoritative documentation directly explains the capability or step.

### Implicit
The skill assumes prior knowledge. Examples include choosing suitable assets, understanding material properties, preparing source files, setting up a test scene, or knowing what quality criteria matter.

### Missing
A requirement for this project is not covered or not available. It may require another tool, asset, dependency, workflow, or specialist skill.

### Uncertain
The answer is not established. It needs documentation, inspection, a small experiment, or user clarification.

## Detection questions

For each project layer, consider:

1. What must be true for this layer to work?
2. What would an experienced practitioner decide before starting?
3. What inputs, assets, formats, dimensions, or references are required?
4. What choices affect later stages?
5. What can fail, and how would we detect it?
6. What does the target skill handle, and what must another tool or the user handle?
7. What evidence would confirm the proposed approach?

## Prioritization

Rank gaps using:
- **Blocker:** progress cannot safely or meaningfully continue without resolving it.
- **High impact:** strongly affects quality, feasibility, cost, or later architecture.
- **Useful:** improves the result but can be deferred.
- **Optional:** polish or exploration that is not necessary for the agreed outcome.

Resolve blockers first. Present only the next useful group of decisions, not the entire gap inventory.

## Output format

For each important gap, record:

- Gap:
- Category: Explicit / Implicit / Missing / Uncertain
- Why it matters:
- Evidence or source:
- Possible resolutions:
- Recommendation:
- User decision required:
- Downstream implications:
- Status: Approved / Proposed / Unknown / Rejected

Never turn an uncertain item into a fact to make the analysis look complete.
