# SmartShopLab — Agent operating manual

This file is the **entry point** for coding agents (Cursor, Claude Code, OpenCode, etc.).

Portable Agentic QE skills are project-agnostic and live in the internal pack, exposed to agents at `.agents/skills/` (symlink to `packages/agentic-qe/skills/`):

→ [`.agents/skills/REGISTRY.md`](.agents/skills/REGISTRY.md) · pack docs: [`packages/agentic-qe/`](packages/agentic-qe/README.md)

Load **one skill at a time** based on the task. Everything project-specific (URLs, commands, quirks) is in the **Project profile** below.

---

## Monorepo map

| Path | Role |
|------|------|
| `backend/` | Express + TS API (`:3001`). Catalog, cart, AI chat (mock / OpenRouter), judge |
| `web-frontend/` | React + Vite + Tailwind (`:5173`). Hosted on Vercel |
| `mobile-app/` | Expo SDK 52 + NativeWind. Local via Metro / Expo Go |
| `tests/e2e-web/` | Playwright (production specs + `architecture/` pattern) |
| `tests/e2e-mobile/` | Maestro flows |
| `tests/api-integration/` | Newman / Postman |
| `tests/contract-tests/` | Pact consumer / provider (+ demo FAIL) |
| `tests/performance/` | k6 |
| `tests/ai-evals/` | Heuristic + LLM-as-judge |
| `monitoring/synthetic/` | Hosted canary probes (`check.mjs` + `targets.json`, zero dependencies) |
| `packages/agentic-qe/` | Internal skill pack (project-agnostic skills) |
| `.agents/skills/` | Symlink to the skill pack so agents discover skills |
| `published-reports/` | Versioned HTML for GitHub Pages |
| `.github/workflows/` | `pipeline.yml` (orchestrator), `_*.yml` (reusable stages), `synthetic.yml` (scheduled canary), `qa-reports.yml` (evidence → Pages) |
| `.github/actions/` | Composite actions shared by the stages (`setup-node-deps`) |

---

## Non-negotiables

1. **Do not break** existing `npm run test:*` scripts or replace them with parallel runners.
2. **English** UI/docs/catalog copy in this lab.
3. Playwright: prefer `getByRole` / `getByLabel`; avoid fixed `waitForTimeout`.
4. Web CI chat uses **`ai-mock`**. OpenRouter is for mobile AI / evals — respect free-tier quotas.
5. Intentional demo failures are **not** product blockers (see Project profile → Known intentional failures).
6. Secrets stay in gitignored `.env*` / host env vars — never commit keys.
7. After changing `.env.ai-evals`, **restart the backend** (avoid stale processes on `:3001`).

---

## Which skill to open

| Task | Skill |
|------|-------|
| Diff → test ideas | `shift-left-refinement` |
| Explore a flow (UI+API+state) | `agentic-exploratory-testing` |
| Write/refactor Playwright architecture tests | `playwright-architecture-automation` |
| GO / NO-GO sign-off | `release-gate-signoff` |
| Canary / CI failure triage | `synthetic-observability-triage` |

Path pattern: `.agents/skills/<skill>/SKILL.md`. Full index: `.agents/skills/REGISTRY.md`.

---

# Project profile (SmartShopLab-specific)

Skills read this section for project-specific values. Do not duplicate it inside skills.

## Core commands

```bash
npm run dev                 # API + web
npm run test:web            # Playwright
npm run test:api-postman    # Newman (must pass)
npm run test:contract:provider
npm run test:load           # k6
npm run test:mobile -- tests/e2e-mobile/flows/catalog-and-cart.yaml
npm run test:mobile:ai      # needs OpenRouter quota
npm run test:synthetic      # canary against the hosted web + API
npm run reports:collect     # copy HTML → published-reports/
```

## Ports & hosted URLs

| Service | Local | Hosted |
|---------|-------|--------|
| API | `http://localhost:3001` | https://smartshoplab.onrender.com |
| Web | `http://localhost:5173` | https://smart-shop-lab-web-frontend.vercel.app |
| QA reports | — | https://haciendotestingqa.github.io/SmartShopLab/ |

Health: `GET /health` · Catalog: `GET /api/products` · Cart: `GET /api/cart` · Chat: `POST /api/ai/chat`

## Test layers and tools

| Layer | Tool | Command |
|-------|------|---------|
| Web UI | Playwright | `npm run test:web` |
| API | Newman | `npm run test:api-postman` |
| Contract | Pact | `npm run test:contract:provider` |
| Load | k6 | `npm run test:load` |
| Mobile UI | Maestro | `npm run test:mobile -- tests/e2e-mobile/flows/catalog-and-cart.yaml` |
| Mobile AI | Maestro + OpenRouter | `npm run test:mobile:ai` |
| AI quality | Heuristic + LLM judge | `tests/ai-evals/` |

## Evidence and artifacts (for sign-off)

| Suite | Artifact |
|-------|----------|
| Web E2E | `tests/e2e-web/reports/` |
| API | Newman HTML report |
| Contracts | Pact provider verification output |
| Load | k6 HTML report |
| Mobile | Maestro run output |
| Published | https://haciendotestingqa.github.io/SmartShopLab/ |
| Hosted checks | Vercel web + Render `/health` + `/api/products` |

## Known intentional failures (not blockers)

- `npm run test:api-postman:fail` (`count === 999`)
- `npm run test:contract:provider:demo-fail` (`magicField`)

These are teaching demos, not product regressions.

## Triforce probes

| Leg | Probes |
|-----|--------|
| UI | Web `:5173` or Vercel; mobile via Expo Go |
| API | `/health`, `/api/products`, `/api/cart`, `/api/ai/chat` on `:3001` or Render |
| State | Cart contents, theme mode, chat session, cold-start splash |
| Data store | None — backend state is in-memory (no database) |

State reset: `POST /api/cart/reset`. Cart seed starts with **2** items; purchase assertions often assume laptop quantity math against that seed.

## Constraints for test design

- Prefer accessible locators: `getByRole`, `getByLabel`, then `getByTestId` / `testID`.
- Web CI chat uses **ai-mock**; never require OpenRouter for PR gates.
- OpenRouter free tier is quota-limited (~50 requests/day, key-wide): keep AI tests out of PR gates.
- Cart endpoints: `POST /api/cart/items` (modes add/set/remove); invalid `productId` returns `400`.

## Environments and hosting quirks

- Render free tier may cold-start 30-60s — wait/retry before filing "API down".
- Hosted catalog can lag after code changes until a manual redeploy on Render.
- Cancelled concurrent CI runs are not product failures.

## Playwright architecture

- Root: `tests/e2e-web/` · `testDir`: `tests/e2e-web/tests/`
- **Building blocks** in `tests/e2e-web/architecture/`: `config/` (TestContext + data), `api/` (ApiBase), `components/` (UiBase, Header, Catalog, Cart), `fixtures/` (injection + auto cart reset).
- **Specs** in `tests/e2e-web/tests/architecture/` (they must live under `testDir`), tagged with `@atc:ATC-XXX-NNN` in the title.
- Legacy specs (`purchase-flow.spec.ts`, `ai-chat.spec.ts`) remain valid and coexist with architecture specs.
- Workers: `1` on purpose. The backend cart is global state shared by all specs; parallel files interleave and fail.
- Run: `npm run test:web` (all), or `cd tests/e2e-web && npx playwright test tests/architecture --grep @atc` (only the architecture specs).

## MCP servers

Declared in `.mcp.json` (`.cursor/mcp.json` is a symlink to it). Versions are pinned; no secrets are needed.

| Server | Use it for | Do not use it for |
|--------|-----------|-------------------|
| `playwright` | UI leg of exploratory testing: navigate, snapshot, click on the running web app | CI gates (use `npm run test:web`), writing selectors blindly without a snapshot |
| `context7` | Up-to-date docs for libraries (Playwright, Pact, k6, Expo, Express...) before generating code | Project-specific facts (those live in this file) |

Not configured on purpose: a database MCP (the backend has no database) and an OpenAPI MCP (there is no OpenAPI spec; API checks use `curl` or the Postman collection in `tests/api-integration/`).

Rules:

- Start the app first (`npm run dev`) before exploring locally.
- Prefer the MCP's accessibility snapshot over screenshots to find elements; translate findings into `getByRole` / `getByLabel` locators.
- MCP exploration produces **findings and test ideas**, not durable tests by itself.

## Synthetic targets

| Target | URL |
|--------|-----|
| Web | https://smart-shop-lab-web-frontend.vercel.app |
| API health | https://smartshoplab.onrender.com/health |
| Catalog | https://smartshoplab.onrender.com/api/products |

Canary: `npm run test:synthetic` → `monitoring/synthetic/check.mjs`. The executable source of truth for URLs and expectations is `monitoring/synthetic/targets.json` (keep this table in sync). Override targets with `SYNTHETIC_WEB_URL` / `SYNTHETIC_API_URL` to probe a local stack.

## CI model

| Workflow | Role | Trigger |
|----------|------|---------|
| `pipeline.yml` | Orchestrator: decides which stages run | Pull request to `main`; manual with `stage` = `gate` / `regression` / `synthetic` |
| `_test-build.yml` | TestBuild: `npm ci` + `npm run build` | Called by the pipeline |
| `_smoke.yml` | Smoke: only Playwright specs tagged `@p0` (`--grep @p0`) | Called by the pipeline |
| `_regression.yml` | Regression: all web specs + Newman + Pact (no demo FAILs, no AI evals) | Manual (`stage=regression`) |
| `_synthetic.yml` | Canary stage | Called by `synthetic.yml` and the pipeline |
| `synthetic.yml` | Scheduled canary (every 6 hours) + manual | Cron / manual |
| `qa-reports.yml` | **Evidence → GitHub Pages** publisher (concurrency `cancel-in-progress: true`) | Push to `main` / manual |

- The pipeline's `Gate` job is the single check to require in branch protection (TestBuild + Smoke).
- Gate failures (block merge) are separate from evidence-publishing failures and from monitoring (canary never blocks a PR).
- Smoke selects tests by the Playwright tag `@p0` (`test(title, { tag: '@p0' }, fn)`), not by the title text. Priorities are tags (`@p0`, `@p1`); keep the `@atc:` id in the title for traceability.
- Reusable workflows must live in `.github/workflows/` (GitHub requirement); the `_` prefix marks "not run on their own".
- Cancelled concurrent runs are not product failures.
