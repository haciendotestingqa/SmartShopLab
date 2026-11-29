---
name: shift-left-refinement
description: Turn a code diff, PR, or user story into a reviewable test plan (with @atc ids, priorities and a PR-gate vs regression split) before any automation is written. Use when changes land in product code and test ideas are needed first.
---

# Skill: Shift-left refinement

## When to use

A diff, PR or story changes product behavior and you need **test ideas before** writing automation.

## Goal

Produce a short, reviewable test plan aligned with the project's layered strategy (UI / API / contract / non-functional), with traceable `@atc` ids.

## Inputs

- Git diff or list of changed files
- Optional: acceptance criteria / existing `@atc` ids
- **Project profile** in root `AGENTS.md` (layers, constraints, test data)

## Procedure

1. Summarize the change in 2-4 bullets (user-visible behavior vs internals).
2. Map the blast radius using the layers listed in the project profile (API, web, mobile, contracts, AI/non-functional, ...).
3. Propose cases in this table:

| ID | Layer | Type | Scenario | Priority | Automate with |
|----|-------|------|----------|----------|---------------|
| ATC-<AREA>-NNN | per profile | happy / edge / negative | ... | P0-P2 | tool from profile |

4. Call out **what not to automate** (one-off visuals, pure copy tweaks, third-party quota behavior).
5. Split the plan into the **smallest PR gate** (fast, deterministic) vs **full regression**.

## Priority definitions

| Priority | Meaning | Typical placement |
|----------|---------|-------------------|
| P0 | If it breaks, the core business flow is unusable | PR gate + every deploy |
| P1 | Important behavior or common edge case | Regression (and PR gate if cheap) |
| P2 | Nice-to-have, rare edge, cosmetic | Regression / exploratory only |

## `@atc` id convention

`ATC-<AREA>-<NNN>` (e.g. `ATC-CART-001`). One id = one verifiable acceptance case. The same id is used in the plan, in the test title/annotation, and in the release sign-off.

## Rules

- Respect the **Constraints** listed in the project profile (locators, determinism, quotas, test data).
- Do not propose replacing existing test scripts; extend them.
- Do not write automation code in this skill: output the plan only.

## Output format

```markdown
## Change summary
- ...

## Risks
- ...

## Proposed cases
| ID | Layer | Type | Scenario | Priority | Tool |

## PR gate (minimum)
- [ ] ...

## Full regression (optional)
- [ ] ...

## Not automated (and why)
- ...
```
