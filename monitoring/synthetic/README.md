# Synthetic canary

Small, dependency-free probes that check the **hosted** SmartShopLab (Vercel web + Render API) the way a user would reach it. It answers one question: *is production reachable and serving the right thing right now?*

This is **monitoring**, not a test gate: it never blocks a PR. It runs on a schedule (`.github/workflows/synthetic.yml`) and on demand.

## Run it

```bash
npm run test:synthetic
```

Point it at a local stack instead of production:

```bash
SYNTHETIC_WEB_URL=http://localhost:5173 SYNTHETIC_API_URL=http://localhost:3001 npm run test:synthetic
```

Exit code is `0` when every probe passes and `1` otherwise. The last result is written to `monitoring/synthetic/reports/last-run.json` (gitignored).

## Probes (`targets.json`)

| Probe | Checks |
|-------|--------|
| `web-home` | Vercel returns `200` and the page mentions `SmartShopLab` |
| `api-health` | Render `/health` returns `200` and `status: "ok"` |
| `api-catalog` | `/api/products` returns `200`, `count >= 4`, and the English catalog (`SmartBook Pro Laptop`) |

`api-catalog` also catches the "API is up but serving a stale deploy" case (for example the old Spanish catalog).

## Failure classes

| Class | Meaning | Retried? |
|-------|---------|----------|
| `infra` | No response, timeout or HTTP 5xx | Yes (free-tier cold starts take 30-60s) |
| `routing` | Unexpected status such as 404 | No |
| `content` | `200` but the body is wrong | No (deterministic: stale deploy or wrong service) |

Use the `synthetic-observability-triage` skill to decide the next action from a failure.

## Add a probe

Add an entry to `probes` in `targets.json` with `target` (`web` or `api`), `path` and `expect` (`status`, `bodyIncludes`, `json`, `jsonMin`). No code changes needed.
