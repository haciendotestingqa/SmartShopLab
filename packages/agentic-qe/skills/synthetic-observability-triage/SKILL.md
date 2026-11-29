---
name: synthetic-observability-triage
description: Triage a failed synthetic/canary check or CI run by classifying the cause (infra, deploy lag, flaky test, quota, product bug) and recommending one next action. Use when a hosted probe or pipeline run fails.
---

# Skill: Synthetic observability and CI triage

## When to use

- A **synthetic/canary** probe against a hosted environment fails, or
- A CI run fails and needs a root-cause assessment

## Goal

Decide quickly whether it is **environment, product, flaky infrastructure, or quota**, then propose the smallest next action.

## Inputs

- Failure output (canary log, CI log, trace, screenshot)
- **Project profile** in root `AGENTS.md`: synthetic targets, CI workflow notes, known hosting quirks

## Triage procedure

1. **Classify the failure**

| Signal | Likely class |
|--------|--------------|
| DNS / TLS / 5xx that persists after one retry | Infrastructure |
| Health OK but content stale or wrong | Deploy lag / wrong service |
| Timeout only in CI, passes locally | Cold start / server startup / selector drift |
| Third-party `429` or wrapped `502` | Quota, not application logic |
| Assertion fails reproducibly everywhere | Product regression |
| Cancelled run | Concurrency policy, not a failure |

2. **Gather artifacts**: CI logs, Playwright trace/screenshot, API run output, mobile debug output.
3. **Hypotheses** (max 3), ranked by likelihood.
4. **One primary next action**: rerun, warm the host, redeploy, fix selector, rotate key, open a bug.

## Rules

- Retry once before declaring an outage on free-tier hosting.
- Never conclude "product bug" without a reproduction or a deterministic assertion failure.
- Separate **gate** failures (block merge) from **evidence publishing** failures.

## Output format

```markdown
## Incident summary
## Classification
## Hypotheses
## Recommended next action
## Evidence links
```
