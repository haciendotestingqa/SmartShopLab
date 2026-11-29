# Skills registry

Index of the Agentic QE skills. Agents: load **exactly one** skill that matches the task, and read the **Project profile** in root `AGENTS.md` for project-specific values.

| Skill | Trigger (when the user asks to...) | Input | Output |
|-------|------------------------------------|-------|--------|
| [`shift-left-refinement`](shift-left-refinement/SKILL.md) | plan tests from a diff/PR/story, "what should we test", test plan | Diff, story or acceptance criteria | Test plan with `@atc` ids, priorities, PR gate vs regression |
| [`agentic-exploratory-testing`](agentic-exploratory-testing/SKILL.md) | explore a flow, hunt bugs, validate a fix | A charter (one sentence) | Findings: bugs, risks, questions |
| [`playwright-architecture-automation`](playwright-architecture-automation/SKILL.md) | write/refactor web E2E automation | `@atc` plan or acceptance criteria | Components + fixtures + spec with `@atc` titles |
| [`release-gate-signoff`](release-gate-signoff/SKILL.md) | GO / NO-GO, release readiness, sign-off | Suite results and artifacts | Verdict + blockers + residual risks |
| [`synthetic-observability-triage`](synthetic-observability-triage/SKILL.md) | canary or CI failure, "why did the pipeline fail" | Failure logs/artifacts | Classification + hypotheses + next action |

## Conventions

- Skills are **project-agnostic**. Anything specific (URLs, ports, commands, quirks, intentional failures) lives in `AGENTS.md` → **Project profile**.
- Each skill is a folder with a `SKILL.md` (frontmatter `name` + `description`) so agents can discover it automatically.
- Workflow order in a typical change: `shift-left-refinement` → `playwright-architecture-automation` → (CI) → `synthetic-observability-triage` → `release-gate-signoff`; `agentic-exploratory-testing` any time before durable automation.

## Not covered yet (candidates)

Sprint-level test orchestration, regression selection, test documentation, and project discovery/onboarding skills.
