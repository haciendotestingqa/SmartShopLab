---
name: playwright-architecture-automation
description: Generate or refactor Playwright web E2E tests using a Components + Fixtures architecture with @atc traceability and accessible locators. Use when writing new web automation or moving specs toward the maintainable architecture pattern.
---

# Skill: Playwright automation (Components + Fixtures)

## When to use

Generating or refactoring **web** E2E tests toward the production-oriented architecture: reusable **components** and dependency-injected **fixtures**, instead of giant page objects or copy-pasted steps.

## Goal

Maintainable tests that:

- Receive collaborators through **fixtures** (dependency injection)
- Encapsulate UI behavior in **components** and HTTP behavior in an **API base**
- Carry acceptance traceability with **`@atc`** ids

## Building blocks

| Block | Responsibility |
|-------|----------------|
| `TestContext` | Shared config (base URLs, helpers) injected into everything else |
| `UiBase` / `ApiBase` | Common UI and HTTP primitives (navigation, request helpers) |
| Components (`Catalog`, `Cart`, ...) | One class per UI area, exposing intent-level methods |
| Fixtures | Wire components + context into `test(...)` so specs stay declarative |
| Specs | One focused file per flow; titles carry `@atc` ids |

Folder locations come from the **Project profile** in root `AGENTS.md`. A typical layout:

```
architecture/           # building blocks (not specs)
  config/               # TestContext + shared test data
  api/                  # ApiBase (HTTP setup/checks)
  components/           # UiBase + one class per UI area
  fixtures/             # test.extend(...) wiring + auto setup/teardown
tests/architecture/     # specs (must live under Playwright testDir)
```

Shared state (a global cart, a shared user) forces serial execution. Keep one worker or serialize the affected specs, and say so in the config comment.

## Conventions

1. **Locators:** `getByRole` / `getByLabel` first; `getByTestId` only for non-accessible seams.
2. **No fixed `waitForTimeout`.** Use web-first assertions and wait on visible outcomes.
3. **API setup/teardown** goes through the `ApiBase`/Playwright `request`, never through UI clicks.
4. **Traceability:** put `@atc:ATC-XXX-NNN` in the `test(...)` title or in `test.info().annotations`.
5. **Coexistence:** never delete or rewrite existing specs unless asked; add architecture specs in parallel.
6. Keep the existing test scripts green; architecture specs must live under Playwright's `testDir`.
7. Assert **visible outcomes** (text, role state, URL), not implementation details.

## Generation recipe

1. Read acceptance criteria (or the shift-left plan) and assign `@atc` ids.
2. Identify the components needed; reuse existing ones before creating new ones.
3. Extend `TestContext` and fixtures only if a new collaborator is required.
4. Write one spec per flow, tagging every test with its `@atc` id.
5. Run with the command from the profile (filter by file or `--grep @atc`).

## Output

- New/updated files under the architecture folder and the specs folder
- Short note: which `@atc` ids are covered
- The exact command used to verify locally and its result
