# SmartShopLab

[![QA Reports](https://github.com/haciendotestingqa/SmartShopLab/actions/workflows/qa-reports.yml/badge.svg)](https://github.com/haciendotestingqa/SmartShopLab/actions/workflows/qa-reports.yml)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20web-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2052-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Maestro](https://img.shields.io/badge/Maestro-mobile%20E2E-3F51B5)](https://maestro.dev/)
[![k6](https://img.shields.io/badge/k6-load%20testing-7D64FF?logo=k6&logoColor=white)](https://k6.io/)
[![Pact](https://img.shields.io/badge/Pact-contract%20testing-F4A300)](https://pact.io/)
[![Canary](https://github.com/haciendotestingqa/SmartShopLab/actions/workflows/synthetic.yml/badge.svg)](https://github.com/haciendotestingqa/SmartShopLab/actions/workflows/synthetic.yml)
[![Reports](https://img.shields.io/badge/QA%20reports-GitHub%20Pages-222?logo=githubpages&logoColor=white)](https://haciendotestingqa.github.io/SmartShopLab/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Omnichannel e-commerce **QA lab** (web + mobile + API) with an AI store assistant (**Lumina**). Built to practice full-stack TypeScript and a layered test strategy: E2E, contracts, API, load, and LLM quality.

**What this demonstrates**

- **Layered testing:** UI regression, contracts, API, capacity and LLM quality are kept in separate suites instead of one flaky pile.
- **Agentic QE:** an `AGENTS.md` entry point, a project-agnostic skill pack and pinned MCP servers let coding agents do QA work consistently.
- **CI with three roles:** a PR gate (`Gate`), evidence published to GitHub Pages, and a scheduled canary that never blocks a PR.
- **Finding to fix:** an accessibility bug goes from issue to fix to regression test (see [the example](#example-finding-to-fix)).

**Built by** [@haciendotestingqa](https://github.com/haciendotestingqa)

**CI evidence:** [Actions](https://github.com/haciendotestingqa/SmartShopLab/actions) · [latest green QA Reports run](https://github.com/haciendotestingqa/SmartShopLab/actions/workflows/qa-reports.yml)

## Table of contents

- [Overview](#overview)
- [Live demo](#live-demo)
- [Screenshots](#screenshots)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [How to try the lab](#how-to-try-the-lab)
- [Test matrix](#test-matrix)
- [Project layout](#project-layout)
- [Environment variables](#environment-variables)
- [AI testing strategy](#ai-testing-strategy)
- [Agentic QE layer](#agentic-qe-layer)
- [Design system](#design-system)
- [API endpoints](#api-endpoints)
- [CI/CD](#cicd)
- [Example: finding to fix](#example-finding-to-fix)
- [License](#license)

## Overview

| Layer | Tool | What it validates |
|-------|------|-------------------|
| Web E2E | Playwright | Purchase flow + chat UI against **ai-mock** (stable, no API key) |
| Mobile E2E | Maestro | Catalog / cart in Expo Go |
| Mobile AI | Maestro + LLM-as-judge | Real OpenRouter reply quality vs catalog rubric |
| API | Newman / Postman | Health, products, cart, AI chat (+ intentional demo FAIL) |
| Contracts | Pact | Consumer/provider green path + `magicField` demo break |
| Load | k6 | Capacity (p95/p99, errors, timeouts) — not model quality |
| AI evals | OpenRouter + rules / judge | Hallucination probes and rubric scoring |
| Monitoring | Synthetic canary (Node, no dependencies) | Hosted web + API reachable and serving the right content, every 6 hours |
| Agentic QE | `AGENTS.md` + skill pack + MCP | Consistent, traceable QA work by coding agents (`@atc` ids, `@p0` smoke tags) |
| Reports | GitHub Actions → Pages | HTML evidence published on every `main` push |

> [!NOTE]
> This is an **educational lab**, not a production store. Web chat uses a deterministic mock; the mobile app can call a real LLM (OpenRouter) for quality demos.

**Portfolio takeaway:** one monorepo that shows how to separate UI regression, contracts, capacity, and LLM quality instead of mixing them into a single flaky suite.

## Live demo

| Piece | URL |
|-------|-----|
| Web (Vercel) | https://smart-shop-lab-web-frontend.vercel.app |
| API health (Render) | https://smartshoplab.onrender.com/health |
| Catalog JSON | https://smartshoplab.onrender.com/api/products |
| QA reports (Pages) | https://haciendotestingqa.github.io/SmartShopLab/ |

- **No clone:** web + API + HTML reports.
- **Mobile:** clone → Metro → Expo Go (path **C**). No public APK/IPA/QR.

> [!WARNING]
> Render free tier has a **cold start** (~30–60 s on the first request). The web/app splash retries `/api/products` with backoff.

## Screenshots

Web app (dark theme is the default; the toggle switches to light):

| Catalog (dark) | Catalog (light) |
|----------------|-----------------|
| ![Product catalog, dark theme](docs/images/web-catalog-dark.png) | ![Product catalog, light theme](docs/images/web-catalog-light.png) |

| Cart | Lumina chat (ai-mock) |
|------|------------------------|
| ![Cart with two items and total](docs/images/web-cart.png) | ![Lumina assistant answering a laptop question](docs/images/web-chat.png) |

Mobile app (Expo Go on Android; the chat uses a real LLM through OpenRouter):

| Catalog | Cart | Lumina chat (real LLM) |
|---------|------|------------------------|
| ![Mobile catalog on Android](docs/images/mobile-catalog.png) | ![Mobile cart on Android](docs/images/mobile-cart.png) | ![Lumina assistant answering on Android with a real LLM reply](docs/images/mobile-chat.png) |

QA evidence published on every `main` push ([open the site](https://haciendotestingqa.github.io/SmartShopLab/)):

![QA Reports index on GitHub Pages](docs/images/qa-reports-site.png)

## Requirements

| Tool | Minimum | Used for |
|------|---------|----------|
| Node.js | 20+ | Monorepo, web, API, scripts |
| npm | 10+ | Workspaces |
| Git | any | Clone |
| Playwright browsers | Chromium | `test:web*` (install **after** `npm install`) |
| K6 | latest stable | `test:load` |
| Maestro CLI | 2.x | `test:mobile*` |
| Newman | bundled (global optional) | `test:api-postman*` |

**Mobile / Maestro also needs:** Android AVD with Play Store (or iOS Simulator), Expo Go SDK 52, `adb` on PATH (Android), and `.env.ai-evals` with `OPENROUTER_API_KEY` for AI flows.

### Tooling install (optional)

<details>
<summary>Linux (Ubuntu/Debian)</summary>

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v && npm -v

curl -Ls "https://get.maestro.mobile.dev" | bash

sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
  --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | \
  sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update && sudo apt-get install k6
```

</details>

<details>
<summary>macOS</summary>

```bash
brew install node k6
curl -Ls "https://get.maestro.mobile.dev" | bash
node -v && npm -v
```

</details>

## Quick start

Tested on Linux with Node 22 and npm 10 (Node 20+ is the minimum). The first install takes a few minutes.

```bash
git clone https://github.com/haciendotestingqa/SmartShopLab.git
cd SmartShopLab
npm install                                   # installs every workspace

npx playwright install --with-deps chromium   # Linux
# npx playwright install chromium             # macOS
```

Check the setup with the web suite. It starts the API (`:3001`) and the web (`:5173`) by itself:

```bash
npm run test:web                              # 8 tests, expected: all passed
```

To use the app by hand, run both servers and leave this terminal open:

```bash
npm run dev
# backend http://localhost:3001
# web     http://localhost:5173
```

> [!NOTE]
> Verified on a fresh clone of `main` (Linux, Node 22): `npm install`, the Chromium install, `npm run build` and `npm run test:contract:consumer`.

### Optional: AI keys

Only the AI suites need a key. The web suite uses the deterministic mock and needs none.

```bash
cp .env.ai-evals.example .env.ai-evals        # then set OPENROUTER_API_KEY and OPENROUTER_MODEL
```

Get a key at https://openrouter.ai/keys. The backend reads `.env.ai-evals` at startup, so restart `npm run dev` after editing it.

## How to try the lab

| Path | Channel | Clone? | Goal |
|------|---------|--------|------|
| **A** | Hosted web + API | No | Browse the store + reports |
| **B** | Local web + API + suites | Yes | Playwright, Pact, Newman, k6 |
| **C** | Mobile (Expo Go) | Yes | App UI + optional Maestro / AI judge |

### A) Hosted demo (no clone)

1. Open https://smart-shop-lab-web-frontend.vercel.app  
2. Check catalog, cart, and chat (**ai-mock** on web).  
3. Optional API: [/health](https://smartshoplab.onrender.com/health) · [/api/products](https://smartshoplab.onrender.com/api/products)  
4. Optional reports: https://haciendotestingqa.github.io/SmartShopLab/  
5. `https://smartshoplab.onrender.com/` → `Cannot GET /` is **expected** (API only).

### B) Local suites (web + API)

Suites 3, 4, 5 and 6 need the API running, so start it first in its own terminal and leave it open:

```bash
npm run dev   # terminal 1, leave running
```

Suites 1 and 2 do not need it (suite 1 starts its own servers). k6 (suite 6) needs the `k6` binary, see [Requirements](#requirements).

| # | Suite | Command | Expected | HTML report |
|---|-------|---------|----------|-------------|
| 1 | Playwright | `npm run test:web` | 8 passed | `tests/e2e-web/reports/playwright-report.html` |
| 2 | Pact consumer | `npm run test:contract:consumer` | 3/3 | `tests/contract-tests/reports/pact-consumer-report.html` |
| 3 | Pact provider | `npm run test:contract:provider` | Green | `tests/contract-tests/reports/pact-provider-report.html` |
| 3b | Pact demo FAIL | `npm run test:contract:provider:demo-fail` | **Expected FAIL** (`magicField`) | `.../pact-provider-demo-fail-report.html` |
| 4 | Newman OK | `npm run test:api-postman` | 0 failed | `tests/api-integration/reports/newman-report.html` |
| 5 | Newman demo FAIL | `npm run test:api-postman:fail` | Assert `count === 999` fails | `.../newman-demo-fail-report.html` |
| 6 | k6 | `npm run test:load` | ~40 s, thresholds OK | `tests/performance/reports/k6-report.html` |

**Playwright coverage:** `purchase-flow.spec.ts` (cart outcomes) · `ai-chat.spec.ts` (FAB + mock replies / lifetime-warranty trigger) · `tests/architecture/catalog-cart.spec.ts` (Components + Fixtures pattern, titles carry `@atc:ATC-CART-NNN`, priorities as `@p0` / `@p1` tags).

Run only the architecture specs, or only the smoke subset that gates PRs:

```bash
cd tests/e2e-web
npx playwright test tests/architecture --grep @atc   # architecture specs
npx playwright test tests/architecture --grep @p0    # smoke (PR gate)
```

### C) Mobile app + Maestro (Android emulator)

Steps in order. Each terminal stays open until the last step.

1. **Emulator:** create an Android AVD with Google Play, boot it, and install **Expo Go for SDK 52** on it. The Expo CLI tells you which Expo Go version it expects.
2. **Mobile env:** point the app at your local API.
   ```bash
   cp mobile-app/.env.example mobile-app/.env
   # keep this line (the emulator reaches your PC at 10.0.2.2):
   # EXPO_PUBLIC_API_URL=http://10.0.2.2:3001
   ```
3. **API** (terminal 1): `npm run dev:backend`
4. **Metro** (terminal 2): `npm run start -w mobile-app`, then press `a` to open the app in Expo Go.
5. **Maestro:** install the CLI, then open a new terminal and check it with `maestro --version`. The runner works with the emulator at `emulator-5554` by default; to change it, copy `.env.maestro.local.example` to `.env.maestro.local`.
6. **Run the flows** (terminal 3):
   ```bash
   npm run test:mobile -- tests/e2e-mobile/flows/catalog-and-cart.yaml
   npm run test:mobile:ai   # also needs .env.ai-evals; uses your OpenRouter quota
   ```

If the emulator loses Metro after an AVD restart, reconnect the ports:

```bash
adb reverse tcp:8081 tcp:8081
adb reverse tcp:3001 tcp:3001
```

| Command | Flow |
|---------|------|
| `npm run test:mobile -- tests/e2e-mobile/flows/catalog-and-cart.yaml` | Add to cart → open cart → assert total |
| `npm run test:mobile:ai` | Real LLM reply + catalog checks + LLM judge (`pass=true`) |

Publish local HTML into Pages-ready folders:

```bash
npm run reports:collect
# then commit published-reports/**/*.html when you want them on GitHub Pages
```

## Test matrix

| Script | Tool | Prerequisites |
|--------|------|---------------|
| `npm run test:web` | Playwright | Chromium installed. Starts backend and web itself |
| `npm run test:synthetic` | Canary | Internet access. Probes the hosted web + API (override with `SYNTHETIC_WEB_URL` / `SYNTHETIC_API_URL` to test locally) |
| `npm run test:mobile` | Maestro | Emulator with Expo Go, Metro running, backend running (`npm run dev:backend`) |
| `npm run test:mobile:ai` | Maestro + judge | Same as above, plus `.env.ai-evals` with a key |
| `npm run test:load` | k6 | `k6` installed, backend running (`npm run dev`) |
| `npm run test:api-postman` | Newman | Backend running (`npm run dev`) |
| `npm run test:api-postman:fail` | Newman | Backend running (lab FAIL) |
| `npm run test:contract` | Pact critical | Backend running |
| `npm run test:contract:consumer` | Pact consumer | Nothing |
| `npm run test:contract:provider` | Pact provider | Backend running |
| `npm run test:contract:*:demo-fail` | Pact demo | Backend running; expected break |
| `npm run test:ai` | Heuristic evals | `.env.ai-evals` with `OPENROUTER_API_KEY` |
| `npm run test:ai:judge` | LLM judge only | `.env.ai-evals` (no emulator) |

## Project layout

```
SmartShopLab/
├── backend/                 # Express API (TS) + ai-mock / OpenRouter
├── web-frontend/            # React + Vite + Tailwind
├── mobile-app/              # React Native + Expo + NativeWind
├── tests/
│   ├── e2e-web/             # Playwright (specs + architecture/ Components + Fixtures)
│   ├── e2e-mobile/          # Maestro flows
│   ├── performance/         # k6
│   ├── api-integration/     # Postman / Newman
│   ├── contract-tests/      # Pact
│   └── ai-evals/            # Heuristic + LLM-as-judge
├── monitoring/synthetic/    # Canary probes for the hosted web + API (check.mjs + targets.json)
├── packages/agentic-qe/     # Project-agnostic skill pack (source of truth)
├── .agents/skills/          # Symlink to the skill pack so agents discover it
├── AGENTS.md                # Agent entry point: map, rules, Project profile
├── .mcp.json                # Pinned MCP servers (.cursor/mcp.json links to it)
├── scripts/                 # collect-reports.js (local HTML → published-reports/)
├── published-reports/       # Versioned HTML for GitHub Pages
├── docs/images/             # README screenshots
└── .github/
    ├── workflows/           # pipeline (orchestrator) + reusable stages + canary + qa-reports → Pages
    └── actions/             # Composite action shared by the stages (setup-node-deps)
```

## Environment variables

| Variable | Description | Default / notes |
|----------|-------------|-----------------|
| `PORT` | Backend port | `3001` |
| `VITE_API_URL` | Web API URL | Empty locally (Vite proxy); Render on Vercel |
| `EXPO_PUBLIC_API_URL` | Mobile API URL | `http://10.0.2.2:3001` (AVD) or Render URL |
| `EXPO_PUBLIC_AI_PROVIDER` | Mobile AI provider | `openrouter` for real LLM |
| `OPENROUTER_API_KEY` | OpenRouter key | `.env.ai-evals` (gitignored) / Render env |
| `OPENROUTER_MODEL` | Free model id | e.g. `nvidia/nemotron-3.5-lightning:free` |
| `MAESTRO_BACKUP_DIR` | Where `npm run test:mobile*` copies the Maestro run folders (`~/.maestro/tests`), which Maestro purges after 14 days | `~/maestro-runs-backup` |
| `MAESTRO_BACKUP` | Set to `0` to skip that backup | enabled |

> [!WARNING]
> OpenRouter **free-models-per-day** quotas are low. Retries + fallbacks burn the daily budget quickly. After changing `.env.ai-evals`, **restart the backend** so it reloads the key (avoid two processes on `:3001`).

## AI testing strategy

| | **Web — mock** | **App — real LLM + judge** |
|--|----------------|----------------------------|
| Goal | Stable chat **UI** regression | Reply **quality** vs catalog |
| Control | `backend/src/ai-mock.ts` | OpenRouter + second LLM judge |
| When | CI, demos without a key | Hallucination / rubric demos |
| Command | `npm run test:web` | `npm run test:mobile:ai` |

Mock answers *“does chat work?”*; the judge answers *“is the answer acceptable for the store?”*. k6 measures **capacity**, not model quality.

## Agentic QE layer

How coding agents (Cursor, Claude Code, OpenCode) are set up to do QA work in this repo:

| Piece | Where | Role |
|-------|-------|------|
| Entry point | [`AGENTS.md`](AGENTS.md) | Monorepo map, non-negotiables and a **Project profile** (URLs, commands, quirks, intentional failures) |
| Skill pack | [`packages/agentic-qe/`](packages/agentic-qe/README.md) | Five project-agnostic skills; the registry says which one to load |
| Rule bridge | `.cursor/rules/` | Makes the agent read `AGENTS.md` and the registry before QA work |
| MCP servers | [`.mcp.json`](.mcp.json) | `playwright` (explore the running UI) and `context7` (current library docs), versions pinned |
| Test pattern | `tests/e2e-web/architecture/` | Components + Fixtures, specs traced with `@atc:ATC-<AREA>-NNN` |

Skills in the pack (one at a time, chosen by task):

| Skill | Use it to |
|-------|-----------|
| `shift-left-refinement` | Turn a diff or story into a test plan before writing automation |
| `agentic-exploratory-testing` | Explore a flow through UI, API and state; log findings |
| `playwright-architecture-automation` | Write specs with the Components + Fixtures pattern |
| `release-gate-signoff` | Aggregate evidence into GO / GO_WITH_RISK / NO-GO |
| `synthetic-observability-triage` | Classify a canary or CI failure and pick one next action |

> [!NOTE]
> Skills never hold project values. URLs, ports and quirks live only in the Project profile, so the same pack can be reused in other repositories.

## Design system

Neon tokens (`#f714aa` / `#f97b3a` / `#f9d20c`) in `web-frontend/src/theme.ts` and `mobile-app/src/theme.ts`. Dark/light header toggle. Inter (400/600/700). WCAG AA contrast targets.

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/products` | Catalog |
| GET | `/api/products/:id` | Product detail |
| GET | `/api/cart` | Cart |
| POST | `/api/cart/items` | Add / set / remove (`mode`) |
| PATCH | `/api/cart/items/:productId` | Set quantity |
| DELETE | `/api/cart/items/:productId` | Remove item |
| POST | `/api/cart/reset` | Reset cart (web E2E) |
| POST | `/api/ai/chat` | Lumina chat (mock or OpenRouter) |
| POST | `/api/ai/judge` | LLM-as-judge |

## CI/CD

| Workflow | Trigger | What happens |
|----------|---------|--------------|
| [`pipeline.yml`](.github/workflows/pipeline.yml) | Pull request / manual | **Orchestrator**: TestBuild → Smoke → `Gate` (manual `stage=regression` adds full Regression) |
| [`synthetic.yml`](.github/workflows/synthetic.yml) | Every 6 hours / manual | **Canary** against the hosted web + API (never blocks a PR) |
| [`qa-reports.yml`](.github/workflows/qa-reports.yml) | Push to `main` / manual | Install → run web/API/contract/load suites → build reports site → deploy **GitHub Pages** |

Stages are reusable workflows (`.github/workflows/_*.yml`) that the orchestrator composes; the canary logic lives in [`monitoring/synthetic/`](monitoring/synthetic/README.md) (`npm run test:synthetic`).

- `qa-reports-pages` concurrency group with `cancel-in-progress: true` (newer pushes cancel older runs).
- Hosted CD for the product: **Vercel** (web) · **Render** (API). Pages hosts **QA HTML**, not the store UI.
- Local HTML → `npm run reports:collect` → commit `published-reports/**/*.html` when you want a curated snapshot in git.

**Secrets / env (names only):** `OPENROUTER_API_KEY` on Render (and locally in `.env.ai-evals`). Do not commit keys.

## Example: finding to fix

The lab tracks one finding end to end, from the report to the fix:

1. **Finding:** the cart button read `Cart with 1 items`, and every add-to-cart button had the same accessible name. Recorded as issues [#2](https://github.com/haciendotestingqa/SmartShopLab/issues/2) and [#3](https://github.com/haciendotestingqa/SmartShopLab/issues/3) with priority labels.
2. **Fix:** [PR #7](https://github.com/haciendotestingqa/SmartShopLab/pull/7) uses the singular form for one item and names each button after its product (`Add to Cart: <product>`). The visible text stays first, as WCAG 2.5.3 (Label in Name) requires.
3. **Verification:** `@atc:ATC-CART-005` fails on the old label (`Received: "Cart with 1 items"`) and passes on the fix. The add-to-cart locators in `purchase-flow` and the architecture specs use the new accessible names.
4. **Closure:** the PR description carried `Closes #2` and `Closes #3`, so merging it closed both issues.

## License

[MIT](LICENSE). Educational lab by [@haciendotestingqa](https://github.com/haciendotestingqa) — SmartShopLab.
