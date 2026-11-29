---
name: release-gate-signoff
description: Aggregate test evidence from all suites and issue a GO / GO_WITH_RISK / NO-GO verdict with blockers and residual risks. Use after a verification wave (local or CI) when stakeholders need a ship/hold decision.
---

# Skill: Release gate sign-off

## When to use

After a verification wave (local or CI) when someone needs a clear **GO / NO-GO**.

## Goal

Aggregate evidence from the layered suites and recommend ship or hold, with explicit residual risk.

## Inputs

- Results/artifacts of each suite (the list of suites, commands and artifacts is in the **Project profile** in root `AGENTS.md`)
- The list of **known/intentional failures** from the profile (these are not blockers)
- The shift-left plan (`@atc` ids marked P0) when available

## Procedure

1. Collect the result and artifact link for every suite in the profile's evidence table.
2. Separate **intentional/demo failures** from real failures.
3. Check that every **P0 `@atc`** case has a passing result.
4. Classify each remaining failure: product defect, flaky infra, quota/third-party, missing run.
5. Apply the verdict rules below.

## Verdict rules

- **GO:** all P0 paths green; no unexplained failures.
- **GO_WITH_RISK:** only non-P0 failures, flaky infrastructure, quota-limited or skipped optional suites. State each as a residual risk.
- **NO-GO:** any P0 path red, a critical contract broken, a must-pass API suite red, or the hosted environment down after warm-up.

## Output format

```markdown
## Verdict: GO | GO_WITH_RISK | NO-GO

### Evidence
| Suite | Result | Artifact |

### Blockers
- ...

### Residual risks
- ...

### Sign-off note
One paragraph for stakeholders.
```
