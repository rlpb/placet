import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { SKILL, FIX, runNode } from './helpers.mjs';

const SCAN = path.join(SKILL, 'scripts', 'scan.mjs');
const scan = (dir) => {
  const r = runNode(SCAN, [dir, '--json']);
  return { ...r, report: JSON.parse(r.stdout) };
};

test('bad site: every planted problem is found and exit code is 2', () => {
  const { code, report } = scan(path.join(FIX, 'bad-site'));
  assert.equal(code, 2);
  const ids = new Set(report.findings.map((f) => f.id));
  for (const id of ['TPR-01', 'TPR-03', 'TPR-04', 'TPR-05', 'TPR-07', 'CKE-01', 'CKE-02', 'PRV-01', 'PRV-02', 'PRV-03', 'PRV-04',
    'BIZ-02', 'BIZ-03', 'BIZ-04', 'CON-01', 'CON-02', 'CON-04', 'CON-05', 'CON-06', 'CON-07', 'CON-08', 'A11Y-01', 'A11Y-02',
    'A11Y-03', 'A11Y-04', 'A11Y-05', 'A11Y-06', 'SEC-02', 'SEO-01', 'SEO-02', 'SEO-07', 'SEO-09', 'AI-01', 'MKT-01']) {
    assert.ok(ids.has(id), `expected ${id}`);
  }
  assert.equal(report.signals.ecommerce, true);
});

test('good site: no findings at all and exit code 0', () => {
  const { code, report } = scan(path.join(FIX, 'good-site'));
  assert.equal(code, 0);
  assert.deepEqual(report.findings.map((f) => `${f.id} ${f.file || ''}`), []);
});

test('gated scripts and data-src embeds are not reported', () => {
  const { report } = scan(path.join(FIX, 'good-site'));
  assert.ok(!report.findings.some((f) => ['CKE-01', 'TPR-04'].includes(f.id)));
  assert.equal(report.signals.consentManager, true);
});

test('--no-fail always exits 0', () => {
  const r = runNode(SCAN, [path.join(FIX, 'bad-site'), '--no-fail', '--json']);
  assert.equal(r.code, 0);
});

test('Markdown report is produced and mentions references', () => {
  const r = runNode(SCAN, [path.join(FIX, 'bad-site'), '--no-fail']);
  assert.match(r.stdout, /# placet — static audit report/);
  assert.match(r.stdout, /references\/third-parties\.md#fonts/);
});

test('non-existent directory exits 1', () => {
  const r = runNode(SCAN, [path.join(FIX, 'does-not-exist')]);
  assert.equal(r.code, 1);
});

test('React/Next app: tracking SDKs imported from npm are caught, facades are not', () => {
  const { report } = scan(path.join(FIX, 'react-app'));
  const got = report.findings.filter((f) => /^(CKE|TPR)-/.test(f.id)).map((f) => `${f.id} ${f.evidence}`);
  assert.ok(got.includes('CKE-01 import react-ga4'));
  assert.ok(got.includes('CKE-01 GoogleAnalytics from @next/third-parties/google'));
  assert.ok(got.includes('TPR-04 YouTubeEmbed from @next/third-parties/google'));
  assert.ok(got.includes('TPR-04 import react-youtube'));
  assert.ok(got.includes('CKE-03 import @vercel/analytics/react'));
  assert.ok(!got.some((g) => /lite-youtube/.test(g)), 'lite-youtube facade is fine');
  assert.ok(!report.findings.some((f) => f.id === 'A11Y-05'), 'dynamic button text is not an empty button');
});

test('internal links: orphan pages and generic anchor text, with relative and clean URLs resolved', () => {
  const { report } = scan(path.join(FIX, 'links-site'));
  const got = report.findings.filter((f) => ['SEO-17', 'SEO-18'].includes(f.id)).map((f) => `${f.id} ${f.file}`);
  assert.deepEqual(got.sort(), ['SEO-17 orfana.html', 'SEO-18 servizi/index.html']);
});

test('bad site: orphan page and "clicca qui" link are reported', () => {
  const { report } = scan(path.join(FIX, 'bad-site'));
  assert.ok(report.findings.some((f) => f.id === 'SEO-17' && f.file === 'vecchia-offerta.html'));
  assert.ok(report.findings.some((f) => f.id === 'SEO-18' && /clicca qui/.test(f.evidence)));
});
