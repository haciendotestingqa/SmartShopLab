---
name: agentic-exploratory-testing
description: Explore a user flow using the Triforce (UI + API + application state, plus the data store when one exists) and log findings as bugs, risks or questions. Use for bug hunts, release confidence, or validating a fix before or without durable automation.
---

# Skill: Agentic exploratory testing (Triforce)

## When to use

Exploring a flow **without** (or before) writing durable automation: bug hunts, release confidence, validating a fix.

## Goal

Explore through the **Triforce**, not the UI alone:

| Leg | What to observe |
|-----|-----------------|
| **UI** | What the user sees and can do |
| **API** | What the backend actually returns for the same actions |
| **State** | What the application remembers (cart, session, preferences, cache) |
| **Data store** *(only if the project has one)* | Persisted rows/documents behind the state |

The concrete URLs, endpoints, tools and state to probe live in the **Project profile** in root `AGENTS.md`.

## Procedure

1. Write a one-sentence **charter** (e.g. "Quantity changes stay consistent across UI and API").
2. Put the system in a known state (use the reset/seed mechanism from the profile).
3. Exercise the UI path while **mirroring** the critical steps via API (or verifying the API afterward).
4. Note every inconsistency: UI shows X, API returns Y.
5. Log findings as:
   - **Bug**: repro steps + expected vs actual + environment
   - **Risk**: suspicious but no repro yet
   - **Question**: product ambiguity
6. Decide the follow-up: shift-left cases, an architecture spec, an API assertion, or a mobile flow.

## Tooling

If the project profile lists a browser MCP (e.g. Playwright MCP), use it for the UI leg: take an accessibility snapshot before every interaction and derive locators from roles/labels. Use plain HTTP calls for the API leg. Findings are reported in the format above; do not turn them into durable tests inside this skill.

## Environment awareness

- Prefer local runs for exploration; use hosted environments for confidence checks.
- Free-tier hosts may cold-start (see profile). Wait and retry before filing "service down".

## Anti-patterns

- Clicking through the UI only and calling it "API tested"
- Burning third-party quota during exploration (prefer mocks/local)
- Fixed sleeps instead of waiting for visible outcomes or HTTP success
