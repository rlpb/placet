import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { SKILL, FIX, serve, loadPlaywright } from './helpers.mjs';

const dir = path.join(FIX, 'consent-page');
const assets = path.join(SKILL, 'assets', 'consent');
// launched at load time so that `skip` can be decided when tests are declared
const browser = await loadPlaywright();
let srv;

before(async () => {
  srv = await serve(dir, { '/placet-consent.js': path.join(assets, 'placet-consent.js'), '/placet-consent.css': path.join(assets, 'placet-consent.css') });
});
after(async () => { if (browser) await browser.close(); srv.server.close(); });

async function fresh(opts = {}) {
  const context = await browser.newContext(opts);
  const page = await context.newPage();
  const requests = [];
  page.on('request', (r) => requests.push(new URL(r.url()).pathname));
  return { context, page, requests };
}
const skip = () => (!browser ? 'Playwright/Chromium not available' : false);

test('nothing runs before consent; banner has equal buttons and an X', { skip: skip() }, async () => {
  const { context, page, requests } = await fresh();
  await page.goto(srv.url + '/');
  await page.waitForSelector('.cc-banner');
  assert.equal(await page.evaluate(() => window.analyticsRan), undefined);
  assert.equal(await page.evaluate(() => window.trackerLoaded), undefined);
  assert.ok(!requests.includes('/tracker.js'));
  assert.ok(!requests.includes('/embed.html'));
  assert.equal(await page.evaluate(() => document.cookie.includes('_ga')), false);
  const sizes = await page.$$eval('.cc-banner .cc-btn', (bs) => bs.map((b) => { const s = getComputedStyle(b); return [s.backgroundColor, s.color, s.fontSize, s.fontWeight].join('|'); }));
  assert.equal(sizes.length, 3);
  assert.equal(new Set(sizes).size, 1, 'all three choices must share the same style');
  assert.ok(await page.$('.cc-banner .cc-x[aria-label]'));
  assert.ok(await page.$('.cc-embed'), 'placeholder shown for blocked iframe');
  await context.close();
});

test('X closes the banner as a refusal and the choice persists', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  await page.goto(srv.url + '/');
  await page.click('.cc-banner .cc-x');
  assert.equal(await page.$('.cc-banner'), null);
  const state = await page.evaluate(() => window.PlacetConsent.get());
  assert.equal(state.method, 'close');
  assert.deepEqual(state.cats, { analytics: false, marketing: false, media: false });
  await page.reload();
  await page.waitForTimeout(300);
  assert.equal(await page.$('.cc-banner'), null, 'banner not shown again');
  assert.equal(await page.evaluate(() => window.analyticsRan), undefined);
  await context.close();
});

test('Accept all runs blocked scripts in order and loads embeds', { skip: skip() }, async () => {
  const { context, page, requests } = await fresh();
  await page.goto(srv.url + '/');
  await page.click('.cc-banner [data-cc="accept"]');
  await page.waitForFunction(() => window.trackerLoaded === true);
  assert.equal(await page.evaluate(() => window.analyticsRan), 1);
  assert.equal(await page.evaluate(() => window.marketingRan), true);
  await page.waitForTimeout(300);
  assert.ok(requests.includes('/embed.html'));
  assert.equal(await page.$('.cc-embed'), null);
  const consent = await page.evaluate(() => window.dataLayer.filter((e) => e[0] === 'consent').map((e) => [e[1], e[2].analytics_storage, e[2].ad_storage]));
  assert.deepEqual(consent[0], ['default', 'denied', 'denied']);
  assert.deepEqual(consent.at(-1), ['update', 'granted', 'granted']);
  await context.close();
});

test('Customise: only the chosen category is activated', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  await page.goto(srv.url + '/');
  await page.click('.cc-banner [data-cc="customize"]');
  await page.waitForSelector('dialog.cc-modal[open]');
  const checked = await page.$$eval('dialog input[data-cat]', (i) => i.map((x) => x.checked));
  assert.deepEqual(checked, [false, false, false], 'no pre-ticked categories');
  await page.check('dialog input[data-cat="marketing"]');
  await page.click('dialog [data-cc="save"]');
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => window.marketingRan), true);
  assert.equal(await page.evaluate(() => window.analyticsRan), undefined);
  await context.close();
});

test('Footer link reopens preferences; withdrawing consent deletes cookies and reloads', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  await page.goto(srv.url + '/');
  await page.click('.cc-banner [data-cc="accept"]');
  await page.waitForFunction(() => document.cookie.includes('_ga='));
  await page.click('footer [data-consent-open]');
  await page.waitForSelector('dialog.cc-modal[open]');
  await Promise.all([page.waitForEvent('load'), page.click('dialog [data-cc="reject-all"]')]);
  assert.equal(await page.evaluate(() => document.cookie.includes('_ga=')), false);
  assert.equal(await page.evaluate(() => window.analyticsRan), undefined);
  await context.close();
});

test('Escape closes the preferences dialog and keyboard focus returns', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  await page.goto(srv.url + '/');
  await page.focus('.cc-banner [data-cc="customize"]');
  await page.keyboard.press('Enter');
  await page.waitForSelector('dialog.cc-modal[open]');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  assert.equal(await page.$('dialog.cc-modal'), null);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-cc')), 'customize');
  assert.ok(await page.$('.cc-banner'), 'banner still there: no choice made');
  await context.close();
});

test('Embed placeholder: one-off load without storing consent', { skip: skip() }, async () => {
  const { context, page, requests } = await fresh();
  await page.goto(srv.url + '/');
  await page.click('.cc-embed .cc-btn >> nth=0');
  await page.waitForTimeout(300);
  assert.ok(requests.includes('/embed.html'));
  assert.equal(await page.evaluate(() => window.PlacetConsent.get()), null);
  await context.close();
});

test('Bumping the version asks again', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  await page.goto(srv.url + '/?v=1');
  await page.click('.cc-banner [data-cc="reject"]');
  await page.goto(srv.url + '/?v=2');
  await page.waitForSelector('.cc-banner');
  await context.close();
});

test('Global Privacy Control is honoured as a refusal', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }));
  await page.goto(srv.url + '/');
  await page.waitForTimeout(300);
  assert.equal(await page.$('.cc-banner'), null);
  assert.equal((await page.evaluate(() => window.PlacetConsent.get())).method, 'gpc');
  await context.close();
});

test('Works when localStorage is blocked (falls back to a first-party cookie)', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  await context.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await page.goto(srv.url + '/');
  await page.click('.cc-banner [data-cc="reject"]');
  assert.match(await page.evaluate(() => document.cookie), /placet-consent=/);
  await page.reload();
  await page.waitForTimeout(300);
  assert.equal(await page.$('.cc-banner'), null);
  await context.close();
});

test('No console errors', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text()); });
  await page.goto(srv.url + '/');
  await page.click('.cc-banner [data-cc="customize"]');
  await page.click('dialog [data-cc="accept-all"]');
  await page.waitForTimeout(300);
  assert.deepEqual(errors, []);
  await context.close();
});

test('Strict CSP (no inline scripts/styles): JSON config works, no violations', { skip: skip() }, async () => {
  const { context, page } = await fresh();
  const violations = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text()); });
  await page.goto(srv.url + '/csp.html');
  await page.waitForSelector('.cc-banner');
  await page.click('.cc-banner [data-cc="customize"]');
  await page.click('dialog [data-cc="accept-all"]');
  await page.waitForFunction(() => window.trackerLoaded === true);
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('csp-consent')))).method, 'accept');
  assert.deepEqual(violations, []);
  await context.close();
});
