#!/usr/bin/env node
/**
 * Synthetic canary: probes the hosted web + API and exits non-zero when a probe fails.
 * Zero dependencies (Node >= 20, global fetch), so it runs without `npm ci`.
 *
 * Usage:
 *   node monitoring/synthetic/check.mjs
 *   SYNTHETIC_WEB_URL=http://localhost:5173 SYNTHETIC_API_URL=http://localhost:3001 \
 *     node monitoring/synthetic/check.mjs
 *
 * Failure classes follow the `synthetic-observability-triage` skill:
 *   infra   no response / timeout / 5xx   -> retried (cold starts on free tiers)
 *   routing unexpected 4xx or status      -> not retried
 *   content 200 but wrong body            -> not retried (stale deploy / wrong service)
 */
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(await readFile(path.join(here, 'targets.json'), 'utf8'));

const stripSlash = (url) => url.replace(/\/+$/, '');
const baseUrls = {
  web: stripSlash(process.env.SYNTHETIC_WEB_URL ?? config.baseUrls.web),
  api: stripSlash(process.env.SYNTHETIC_API_URL ?? config.baseUrls.api),
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const lookup = (object, dottedPath) =>
  dottedPath.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);

async function fetchOnce(url) {
  const started = performance.now();
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(config.timeoutMs),
      headers: { 'user-agent': 'smartshoplab-synthetic/1.0' },
    });
    const body = await response.text();
    return { status: response.status, body, ms: Math.round(performance.now() - started) };
  } catch (error) {
    // Node's fetch reports a generic "fetch failed"; the real cause (ECONNREFUSED, ENOTFOUND...) lives in `cause`.
    const message = error instanceof Error ? error.message : String(error);
    const code = error instanceof Error ? error.cause?.code : undefined;
    const reason = code ? `${message}: ${code}` : message;
    return { error: reason, ms: Math.round(performance.now() - started) };
  }
}

/** Returns { ok } or { ok: false, klass, reason }. */
function evaluate(expect, result) {
  if (result.error) return { ok: false, klass: 'infra', reason: `no response (${result.error})` };
  if (result.status >= 500) return { ok: false, klass: 'infra', reason: `HTTP ${result.status}` };
  if (result.status !== expect.status) {
    return { ok: false, klass: 'routing', reason: `expected HTTP ${expect.status}, got ${result.status}` };
  }

  for (const text of expect.bodyIncludes ?? []) {
    if (!result.body.includes(text)) {
      return { ok: false, klass: 'content', reason: `body does not include "${text}"` };
    }
  }

  if (expect.json || expect.jsonMin) {
    let parsed;
    try {
      parsed = JSON.parse(result.body);
    } catch {
      return { ok: false, klass: 'content', reason: 'body is not valid JSON' };
    }
    for (const [key, wanted] of Object.entries(expect.json ?? {})) {
      const actual = lookup(parsed, key);
      if (actual !== wanted) {
        return { ok: false, klass: 'content', reason: `${key}: expected ${JSON.stringify(wanted)}, got ${JSON.stringify(actual)}` };
      }
    }
    for (const [key, minimum] of Object.entries(expect.jsonMin ?? {})) {
      const actual = lookup(parsed, key);
      if (typeof actual !== 'number' || actual < minimum) {
        return { ok: false, klass: 'content', reason: `${key}: expected >= ${minimum}, got ${JSON.stringify(actual)}` };
      }
    }
  }

  return { ok: true };
}

async function runProbe(probe) {
  const url = `${baseUrls[probe.target]}${probe.path}`;
  let last = { ok: false, klass: 'infra', reason: 'not run' };
  let result = { ms: 0 };

  for (let attempt = 1; attempt <= config.retry.attempts; attempt += 1) {
    result = await fetchOnce(url);
    last = evaluate(probe.expect, result);
    if (last.ok || last.klass !== 'infra' || attempt === config.retry.attempts) {
      return { id: probe.id, url, attempts: attempt, status: result.status ?? null, ms: result.ms, ...last };
    }
    console.log(`  ${probe.id}: attempt ${attempt} failed (${last.reason}), retrying in ${config.retry.delayMs}ms`);
    await sleep(config.retry.delayMs);
  }
  return { id: probe.id, url, attempts: config.retry.attempts, status: null, ms: result.ms, ...last };
}

console.log(`Synthetic canary -> web: ${baseUrls.web} | api: ${baseUrls.api}\n`);

const results = [];
for (const probe of config.probes) {
  results.push(await runProbe(probe));
}

for (const r of results) {
  const label = r.ok ? 'PASS' : 'FAIL';
  const detail = r.ok ? '' : `  [${r.klass}] ${r.reason}`;
  console.log(`${label}  ${r.id.padEnd(12)} HTTP ${String(r.status ?? '-').padEnd(3)} ${String(r.ms).padStart(5)}ms  attempts=${r.attempts}${detail}`);
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} probes passed`);

const report = { timestamp: new Date().toISOString(), baseUrls, results };
const reportsDir = path.join(here, 'reports');
await mkdir(reportsDir, { recursive: true });
await writeFile(path.join(reportsDir, 'last-run.json'), `${JSON.stringify(report, null, 2)}\n`);

if (process.env.GITHUB_STEP_SUMMARY) {
  const rows = results.map((r) => `| ${r.ok ? 'PASS' : 'FAIL'} | ${r.id} | ${r.status ?? '-'} | ${r.ms}ms | ${r.attempts} | ${r.ok ? '' : `${r.klass}: ${r.reason}`} |`);
  const markdown = ['## Synthetic canary', '', '| Result | Probe | HTTP | Time | Attempts | Detail |', '|---|---|---|---|---|---|', ...rows, ''].join('\n');
  await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
}

process.exit(failed.length > 0 ? 1 : 0);
