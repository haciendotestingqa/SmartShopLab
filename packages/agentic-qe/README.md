# `@smartshoplab/agentic-qe`

Internal **Agentic Quality Engineering** pack: project-agnostic skills that coding agents (Cursor, Claude Code, OpenCode, ...) load to do QA work consistently.

In a real enterprise this would live in a shared platform package (private registry / inner-source repo) consumed by many product repos. Here it lives under `packages/` to demonstrate that shape without a second repository.

## Design

| Layer | Where | Portable? |
|-------|-------|-----------|
| Skills (how to do QA tasks) | `skills/<name>/SKILL.md` + `skills/REGISTRY.md` | Yes, project-agnostic |
| Project profile (URLs, commands, quirks) | root `AGENTS.md` → **Project profile** | No, one per project |
| Agent entry point | root `AGENTS.md` + `.cursor/rules/` | Template per project |

Agents discover the skills through `.agents/skills/` (a symlink to `packages/agentic-qe/skills/`).

## Contents

See [`skills/REGISTRY.md`](skills/REGISTRY.md) for the full list with triggers, inputs and outputs.

## How agents should use this pack

1. Read root [`AGENTS.md`](../../AGENTS.md) (map, non-negotiables, **Project profile**).
2. Open the skill that matches the task via the registry (do not load all skills blindly).
3. Prefer existing `npm run test:*` scripts; never invent parallel runners that replace them.

## Versioning story

- **Lab:** versioned with the monorepo.
- **Enterprise:** publish `@company/agentic-qe@x.y.z` and pin it from product repos.
