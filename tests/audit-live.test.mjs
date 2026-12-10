import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { SKILL, FIX, serve, runNodeAsync, loadPlaywright } from './helpers.mjs';

const AUDIT = path.join(SKILL, 'scripts', 'audit-live.mjs');
const assets = path.join(SKILL, 'assets', 'consent');
const probe = await loadPlaywright();
if (probe) await probe.close();
const skip = !probe ? 'Playwright/Chromium not available' : false;
const servers = [];
after(() => servers.forEach((s) => s.server.close()));

async function audit(fixture, args = []) {
  const s = await serve(path.join(FIX, fixture), { '/placet-consent.js': path.join(assets, 'placet-consent.js'), '/placet-consent.css': path.join(assets, 'placet-consent.css') });
  servers.push(s);
  const r = await runNodeAsync(AUDIT, [s.url + '/', '--json', ...args]);
  return { ...r, report: JSON.parse(r.stdout) };
}
const ids = (r) => new Set(r.findings.map((f) => f.id));

test('bad site: third parties and trackers before consent are caught', { skip }, async () => {
  const { code, report } = await audit('bad-site', ['--quick']);
  assert.equal(code, 2);
  const s = ids(report);
  for (const id of ['TPR-01', 'TPR-03', 'TPR-04', 'TPR-05', 'CKE-01', 'LIVE-04', 'SEO-01', 'A11Y-01']) assert.ok(s.has(id), `expected ${id}`);
});

test('good site with placet-consent: nothing before consent, nothing after reject', { skip }, async () => {
  const { report } = await audit('good-site');
  const p0 = report.findings.filter((f) => f.severity === 'P0');
  assert.deepEqual(p0, []);
  assert.equal(report.beforeConsent.thirdParties.length, 0);
  assert.equal(report.banner.found, true);
  assert.equal(report.banner.reject.text, 'Rifiuta');
  assert.equal(report.afterReject.newThirdParties.length, 0);
  assert.ok(report.afterAccept.thirdParties.some((t) => t.cat === 'analytics'), 'accept flow lists the data map');
});

test('dark-pattern banner: unequal buttons and cookies before consent', { skip }, async () => {
  const { report } = await audit('dark-pattern-site');
  const s = ids(report);
  assert.ok(s.has('LIVE-02'));
  assert.ok(s.has('LIVE-06'));
  assert.ok(s.has('LIVE-03'), 'tracking cookie still present after reject');
  assert.equal(report.findings.find((f) => f.id === 'LIVE-06').severity, 'P0');
});

test('unreachable URL exits cleanly with LIVE-17', { skip }, async () => {
  const r = await runNodeAsync(AUDIT, ['http://127.0.0.1:9/', '--json', '--timeout', '5000']);
  const report = JSON.parse(r.stdout);
  assert.ok(report.findings.some((f) => f.id === 'LIVE-17'));
});
