#!/usr/bin/env node
/**
 * placet audit-live — what a real browser does on your site BEFORE and AFTER consent.
 *
 *   node audit-live.mjs <url> [--json] [--out report.md] [--no-fail] [--quick] [--timeout 30000]
 *
 * Requires Playwright (any of: playwright, playwright-core, @playwright/test).
 *   npm i -D playwright && npx playwright install chromium
 * Optional: axe-core (npm i -D axe-core) for automatic WCAG 2.2 checks.
 *
 * Steps: 1) fresh browser, no interaction: every third-party request and cookie is logged;
 * 2) consent banner analysed (reject option, "X", equal prominence);
 * 3) "Reject" clicked: anything that still fires is a violation;
 * 4) "Accept all" in a new context: the full list of third parties for the cookie policy;
 * 5) HTTPS redirect, security headers, robots/sitemap/security.txt, real 404, mobile overflow,
 *    rendered SEO tags, accessibility (axe-core) and lab LCP.
 * Exit code: 0 = no P0, 2 = P0 found (unless --no-fail), 1 = error.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const VERSION = '1.0.0';
const argv = process.argv.slice(2);
if (!argv.length || argv.includes('--help') || argv.includes('-h')) {
  console.log(`placet audit-live ${VERSION}
Usage: node audit-live.mjs <url> [--json] [--out file] [--no-fail] [--quick] [--timeout ms]
  --quick     skip the reject/accept flows and accessibility scan
  --no-fail   always exit 0`);
  process.exit(argv.length ? 0 : 1);
}
const flag = (n) => argv.includes(n);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const TARGET = argv.find((a) => /^https?:\/\//i.test(a));
if (!TARGET) { console.error('placet: pass a full URL, e.g. http://localhost:4321/'); process.exit(1); }
const AS_JSON = flag('--json');
const OUT = opt('--out', null);
const NO_FAIL = flag('--no-fail');
const QUICK = flag('--quick');
const TIMEOUT = Number(opt('--timeout', 30000));

// ---------------------------------------------------------------- module loading
const req = createRequire(path.join(process.cwd(), 'noop.js'));
let globalRoot = null;
function resolveModule(name) {
  try { return req.resolve(name); } catch { /* try global */ }
  try {
    globalRoot = globalRoot || execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return createRequire(path.join(globalRoot, 'noop.js')).resolve(name);
  } catch { return null; }
}
let pw = null;
for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
  const p = resolveModule(name);
  if (p) { pw = await import(pathToFileURL(p).href); pw = pw.chromium ? pw : pw.default; break; }
}
if (!pw || !pw.chromium) {
  console.error('placet: Playwright not found. Install it in the project:\n  npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}
const axePath = resolveModule('axe-core/axe.min.js');

async function launch() {
  const errors = [];
  for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
    try { return await pw.chromium.launch({ headless: true, ...o }); } catch (e) { errors.push(e.message.split('\n')[0]); }
  }
  console.error('placet: could not start a browser. Run: npx playwright install chromium\n' + errors.join('\n'));
  process.exit(1);
}

// ---------------------------------------------------------------- domain helpers
const MULTI = new Set(['co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'com.au', 'net.au', 'co.jp', 'com.br', 'co.nz', 'co.za', 'com.mx', 'com.tr',
  'com.cn', 'gov.it', 'edu.it', 'github.io', 'netlify.app', 'vercel.app', 'pages.dev', 'web.app', 'firebaseapp.com',
  'herokuapp.com', 'blogspot.com', 'wixsite.com', 'azurewebsites.net', 'cloudfront.net', 'onrender.com', 'fly.dev', 'workers.dev']);
function site(host) {
  host = host.replace(/\.$/, '').toLowerCase();
  if (/^[\d.]+$/.test(host) || host === 'localhost' || host.includes(':')) return host;
  const p = host.split('.');
  if (p.length <= 2) return host;
  const last2 = p.slice(-2).join('.');
  return MULTI.has(last2) ? p.slice(-3).join('.') : last2;
}
// suffix → [category, label]
const KNOWN = [
  ['fonts.googleapis.com', 'fonts', 'Google Fonts'], ['fonts.gstatic.com', 'fonts', 'Google Fonts'], ['typekit.net', 'fonts', 'Adobe Fonts'],
  ['fonts.bunny.net', 'fonts', 'Bunny Fonts'], ['use.fontawesome.com', 'cdn', 'Font Awesome CDN'], ['kit.fontawesome.com', 'cdn', 'Font Awesome CDN'],
  ['cdn.jsdelivr.net', 'cdn', 'jsDelivr'], ['unpkg.com', 'cdn', 'unpkg'], ['cdnjs.cloudflare.com', 'cdn', 'cdnjs'], ['code.jquery.com', 'cdn', 'jQuery CDN'],
  ['ajax.googleapis.com', 'cdn', 'Google Hosted Libraries'], ['bootstrapcdn.com', 'cdn', 'BootstrapCDN'], ['cdn.tailwindcss.com', 'cdn', 'Tailwind Play CDN'],
  ['google-analytics.com', 'analytics', 'Google Analytics'], ['analytics.google.com', 'analytics', 'Google Analytics'], ['googletagmanager.com', 'analytics', 'Google Tag Manager'],
  ['hotjar.com', 'analytics', 'Hotjar'], ['hotjar.io', 'analytics', 'Hotjar'], ['clarity.ms', 'analytics', 'Microsoft Clarity'], ['segment.com', 'analytics', 'Segment'],
  ['segment.io', 'analytics', 'Segment'], ['mxpnl.com', 'analytics', 'Mixpanel'], ['mixpanel.com', 'analytics', 'Mixpanel'], ['amplitude.com', 'analytics', 'Amplitude'],
  ['matomo.cloud', 'analytics', 'Matomo Cloud'], ['plausible.io', 'analytics', 'Plausible'], ['umami.is', 'analytics', 'Umami Cloud'], ['usefathom.com', 'analytics', 'Fathom'],
  ['doubleclick.net', 'advertising', 'Google Ads/DoubleClick'], ['googleadservices.com', 'advertising', 'Google Ads'], ['googlesyndication.com', 'advertising', 'Google AdSense'],
  ['adservice.google.com', 'advertising', 'Google Ads'], ['bat.bing.com', 'advertising', 'Microsoft Ads'], ['ads-twitter.com', 'advertising', 'X Ads'],
  ['ads.linkedin.com', 'advertising', 'LinkedIn Ads'], ['px.ads.linkedin.com', 'advertising', 'LinkedIn Insight'], ['snap.licdn.com', 'advertising', 'LinkedIn Insight'],
  ['analytics.tiktok.com', 'advertising', 'TikTok Pixel'], ['ct.pinterest.com', 'advertising', 'Pinterest Tag'], ['criteo.com', 'advertising', 'Criteo'], ['criteo.net', 'advertising', 'Criteo'],
  ['taboola.com', 'advertising', 'Taboola'], ['outbrain.com', 'advertising', 'Outbrain'], ['sc-static.net', 'advertising', 'Snap Pixel'],
  ['connect.facebook.net', 'social', 'Meta Pixel/SDK'], ['facebook.com', 'social', 'Facebook'], ['instagram.com', 'social', 'Instagram'], ['cdninstagram.com', 'social', 'Instagram'],
  ['platform.twitter.com', 'social', 'X/Twitter'], ['twimg.com', 'social', 'X/Twitter'], ['tiktok.com', 'social', 'TikTok'], ['linkedin.com', 'social', 'LinkedIn'],
  ['youtube.com', 'video', 'YouTube'], ['youtube-nocookie.com', 'video', 'YouTube'], ['ytimg.com', 'video', 'YouTube'], ['googlevideo.com', 'video', 'YouTube'],
  ['vimeo.com', 'video', 'Vimeo'], ['vimeocdn.com', 'video', 'Vimeo'], ['wistia.com', 'video', 'Wistia'], ['wistia.net', 'video', 'Wistia'],
  ['maps.googleapis.com', 'maps', 'Google Maps'], ['maps.gstatic.com', 'maps', 'Google Maps'], ['mapbox.com', 'maps', 'Mapbox'], ['openstreetmap.org', 'maps', 'OpenStreetMap'],
  ['recaptcha.net', 'captcha', 'reCAPTCHA'], ['hcaptcha.com', 'captcha', 'hCaptcha'], ['challenges.cloudflare.com', 'captcha', 'Cloudflare Turnstile'],
  ['tawk.to', 'chat', 'Tawk.to'], ['intercom.io', 'chat', 'Intercom'], ['intercomcdn.com', 'chat', 'Intercom'], ['crisp.chat', 'chat', 'Crisp'], ['tidio.co', 'chat', 'Tidio'],
  ['zdassets.com', 'chat', 'Zendesk'], ['hs-scripts.com', 'chat', 'HubSpot'], ['hubspot.com', 'chat', 'HubSpot'], ['livechatinc.com', 'chat', 'LiveChat'], ['driftt.com', 'chat', 'Drift'],
  ['elfsight.com', 'chat', 'Elfsight widgets'], ['gravatar.com', 'cdn', 'Gravatar'],
  ['iubenda.com', 'cmp', 'iubenda'], ['cookiebot.com', 'cmp', 'Cookiebot'], ['cookieyes.com', 'cmp', 'CookieYes'], ['usercentrics.eu', 'cmp', 'Usercentrics'],
  ['cookielaw.org', 'cmp', 'OneTrust'], ['onetrust.com', 'cmp', 'OneTrust'], ['didomi.io', 'cmp', 'Didomi'], ['axept.io', 'cmp', 'Axeptio'], ['termly.io', 'cmp', 'Termly'],
  ['js.stripe.com', 'payment', 'Stripe'], ['m.stripe.network', 'payment', 'Stripe'], ['paypal.com', 'payment', 'PayPal'], ['paypalobjects.com', 'payment', 'PayPal']
];
function classify(host, pathname = '') {
  if (/(^|\.)google\.[a-z.]+$/.test(host) && pathname.startsWith('/maps')) return { cat: 'maps', label: 'Google Maps' };
  if (/(^|\.)google\.[a-z.]+$/.test(host) && pathname.startsWith('/recaptcha')) return { cat: 'captcha', label: 'reCAPTCHA' };
  for (const [suffix, cat, label] of KNOWN) if (host === suffix || host.endsWith('.' + suffix)) return { cat, label };
  if (/(^|\.)google\.[a-z.]+$/.test(host) || host.endsWith('.gstatic.com')) return { cat: 'google', label: 'Google' };
  return { cat: 'unknown', label: host };
}
const CAT_ID = { fonts: 'TPR-01', cdn: 'TPR-03', video: 'TPR-04', maps: 'TPR-05', captcha: 'TPR-06', social: 'TPR-07', advertising: 'TPR-07', chat: 'TPR-08', analytics: 'CKE-01', google: 'LIVE-01', unknown: 'LIVE-01' };
const TRACKING_CATS = new Set(['analytics', 'advertising', 'social', 'video', 'maps', 'chat', 'fonts', 'google']);
const NON_TECH_COOKIE = /^(_ga|_gid|_gat|_gcl_|_fbp|_fbc|_hj|_clck|_clsk|_uet|_ttp|_pin_|_scid|ajs_|mp_|amplitude|_pk_id|_pk_ses|IDE$|NID$|1P_JAR|__gads|__gpi|test_cookie|fr$|tr$|personalization_id|guest_id|li_|bcookie|lidc|YSC$|VISITOR_INFO1_LIVE|VISITOR_PRIVACY_METADATA|__Secure-YEC|_tt_|hubspotutk|__hs|__hssc|__hssrc|intercom-|crisp-client|TawkConnectionTime|twk_)/;

// ---------------------------------------------------------------- findings
const SEV = {
  'TPR-01': 'P0', 'TPR-02': 'P1', 'TPR-03': 'P1', 'TPR-04': 'P0', 'TPR-05': 'P0', 'TPR-06': 'P1', 'TPR-07': 'P0', 'TPR-08': 'P1', 'CKE-01': 'P0',
  'LIVE-01': 'P1', 'LIVE-02': 'P0', 'LIVE-03': 'P0', 'LIVE-04': 'P0', 'LIVE-05': 'P0', 'LIVE-06': 'P1', 'LIVE-07': 'P1', 'LIVE-08': 'P1', 'LIVE-09': 'P1',
  'LIVE-10': 'P1', 'LIVE-11': 'P1', 'LIVE-12': 'P2', 'LIVE-13': 'P0', 'LIVE-14': 'P2', 'LIVE-15': 'P2', 'LIVE-16': 'P1', 'LIVE-17': 'P0',
  'SEO-01': 'P1', 'SEO-02': 'P1', 'SEO-03': 'P2', 'SEO-04': 'P2', 'SEO-06': 'P1', 'SEO-08': 'P1', 'SEO-13': 'P0', 'SEC-05': 'P2', 'A11Y-01': 'P1', 'A11Y-09': 'P2', 'SEC-01': 'P1'
};
const TITLES = {
  'TPR-01': 'Fonts requested from a third party before consent', 'TPR-03': 'Public CDN requested before consent', 'TPR-04': 'Video provider contacted before consent',
  'TPR-05': 'Map provider contacted before consent', 'TPR-06': 'CAPTCHA provider contacted on load', 'TPR-07': 'Social/advertising tracker contacted before consent',
  'TPR-08': 'Chat widget contacted before consent', 'CKE-01': 'Analytics contacted before consent', 'LIVE-01': 'Unidentified third-party request before consent — identify it',
  'LIVE-02': 'Non-technical cookies set before consent', 'LIVE-03': 'Trackers still fire after clicking "Reject"', 'LIVE-04': 'Trackers present but no consent banner shown',
  'LIVE-05': 'Banner without a way to refuse (button "Rifiuta" or "X")', 'LIVE-06': 'Accept and Reject are not equally prominent', 'LIVE-07': 'HTTP does not redirect to HTTPS',
  'LIVE-08': 'Security headers missing on the live response', 'LIVE-09': 'Unknown URLs return 200 instead of 404 (soft 404)', 'LIVE-10': 'Horizontal scrolling on a 375 px mobile screen',
  'LIVE-11': 'Accessibility violations (axe-core, WCAG 2.2 A/AA)', 'LIVE-12': 'Lab LCP above 2.5 s', 'LIVE-13': 'Site not served over HTTPS',
  'LIVE-14': 'Consent manager loaded from a third party (acceptable; self-hosting is better)', 'LIVE-15': 'Payment script loaded on every page (load it on checkout only if possible)',
  'LIVE-16': 'Third-party requests that start only after "Accept all" — list them in the cookie policy', 'LIVE-17': 'Page failed to load',
  'SEO-01': 'Rendered page has no <title>', 'SEO-02': 'Rendered page has no meta description', 'SEO-03': 'No canonical link in rendered page',
  'SEO-04': 'No og:image in rendered page', 'SEO-06': 'robots.txt not reachable', 'SEO-08': 'sitemap.xml not reachable', 'SEO-13': 'Page is noindex',
  'SEC-05': '/.well-known/security.txt not reachable', 'A11Y-01': 'Rendered <html> has no lang', 'A11Y-09': 'Rendered page has not exactly one <h1>', 'SEC-01': 'Mixed content (http:// resources on an https page)'
};
const findings = [];
const add = (id, evidence, note, sevOverride) => findings.push({ id, severity: sevOverride || SEV[id] || 'P1', title: TITLES[id] || id, evidence, note });

// ---------------------------------------------------------------- page helpers
const LCP_INIT = `(() => { window.__placetLCP = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__placetLCP = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {} })();`;

async function openPage(browser, url, viewport) {
  const context = await browser.newContext({ locale: 'it-IT', viewport: viewport || { width: 1366, height: 900 }, ignoreHTTPSErrors: false });
  await context.addInitScript(LCP_INIT);
  const page = await context.newPage();
  const requests = [];
  page.on('request', (r) => requests.push({ url: r.url(), type: r.resourceType(), t: Date.now() }));
  let response = null, error = null;
  try {
    response = await page.goto(url, { waitUntil: 'load', timeout: TIMEOUT });
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1500);
  } catch (e) { error = e.message.split('\n')[0]; }
  return { context, page, requests, response, error };
}

// Find the consent banner and its controls, piercing open shadow roots.
const BANNER_PROBE = () => {
  const all = [];
  const walk = (root) => {
    for (const el of root.querySelectorAll('*')) { all.push(el); if (el.shadowRoot) walk(el.shadowRoot); }
  };
  walk(document);
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; };
  const label = (el) => ((el.getAttribute('aria-label') || '') + ' ' + (el.innerText || el.value || el.textContent || '')).replace(/\s+/g, ' ').trim();
  const clickable = all.filter((el) => (el.matches('button, a, [role="button"], input[type="button"], input[type="submit"]')) && visible(el));
  const ACCEPT = /^(accetta( tutti| tutto| e chiudi)?|accetto|accept( all| cookies)?|allow( all)?|consenti( tutti)?|ok|va bene|ho capito|got it|agree|i agree|sono d'accordo)$/i;
  const REJECT = /(rifiut|reject|decline|deny|nega|non accett|solo (i )?(cookie )?(tecnici|necessari)|only (strictly )?necessary|necessary only|use necessary|continua senza|continue without)/i;
  const CLOSE = /^(×|✕|✖|x|chiudi|close)$|chiudi|close/i;
  const inBanner = (el) => { let n = el; for (let i = 0; i < 12 && n; i++) { const tx = (n.innerText || '').toLowerCase(); if (/cookie|tracciament|privacy/.test(tx) && tx.length < 5000) return n; n = n.parentElement || (n.getRootNode && n.getRootNode().host) || null; } return null; };
  const describe = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return { text: label(el).slice(0, 60), w: Math.round(r.width), h: Math.round(r.height), fontSize: s.fontSize, fontWeight: s.fontWeight, bg: s.backgroundColor, color: s.color, border: s.borderStyle }; };
  const accept = clickable.find((el) => ACCEPT.test(label(el)) && inBanner(el));
  const container = accept ? inBanner(accept) : clickable.map(inBanner).find(Boolean);
  if (!container) return { found: false };
  const inside = clickable.filter((el) => container.contains(el) || (el.getRootNode && container.contains(el.getRootNode().host)));
  const shown = (el) => (el.innerText || el.value || '').replace(/\s+/g, ' ').trim();
  const isSymbol = (el) => /^[×✕✖xX]?$/.test(shown(el));
  // A real "Reject" button has visible text; an icon-only "X" is the close command.
  const reject = inside.find((el) => !isSymbol(el) && REJECT.test(shown(el))) || inside.find((el) => !isSymbol(el) && REJECT.test(label(el)));
  const close = inside.find((el) => el !== reject && (isSymbol(el) || CLOSE.test(label(el))) && !ACCEPT.test(label(el)));
  const tag = (el, k) => { if (el) el.setAttribute('data-placet-probe', k); };
  tag(accept, 'accept'); tag(reject, 'reject'); tag(close, 'close');
  return { found: true, accept: accept ? describe(accept) : null, reject: reject ? describe(reject) : null, close: close ? describe(close) : null, text: (container.innerText || '').replace(/\s+/g, ' ').slice(0, 200) };
};
async function clickProbe(page, kind) {
  const handle = await page.evaluateHandle((k) => {
    const walk = (root) => { const f = root.querySelector(`[data-placet-probe="${k}"]`); if (f) return f; for (const el of root.querySelectorAll('*')) if (el.shadowRoot) { const r = walk(el.shadowRoot); if (r) return r; } return null; };
    return walk(document);
  }, kind);
  const el = handle.asElement();
  if (!el) return false;
  await el.click({ timeout: 5000 }).catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(2500);
  return true;
}
function thirdParty(requests, origin) {
  const own = site(new URL(origin).hostname);
  const map = new Map();
  for (const r of requests) {
    let u; try { u = new URL(r.url); } catch { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    if (site(u.hostname) === own) continue;
    const c = classify(u.hostname, u.pathname);
    const key = u.hostname + (c.cat === 'maps' || c.cat === 'captcha' ? ':' + c.cat : '');
    if (!map.has(key)) map.set(key, { host: u.hostname, ...c, count: 0, sample: r.url.slice(0, 120) });
    map.get(key).count++;
  }
  return [...map.values()];
}
const cookieRows = (cookies, origin) => {
  const own = site(new URL(origin).hostname);
  return cookies.map((c) => ({ name: c.name, domain: c.domain, firstParty: site(c.domain.replace(/^\./, '')) === own, days: c.expires > 0 ? Math.round((c.expires * 1000 - Date.now()) / 86400000) : 'session', nonTechnical: NON_TECH_COOKIE.test(c.name) }));
};

// ---------------------------------------------------------------- run
const browser = await launch();
const url = new URL(TARGET);
const isLocal = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(url.hostname) || url.hostname.endsWith('.localhost') || url.hostname.endsWith('.test');
const report = { tool: `placet audit-live ${VERSION}`, url: TARGET, date: new Date().toISOString(), beforeConsent: {}, banner: null, afterReject: null, afterAccept: null, headers: {}, endpoints: {}, seo: {}, accessibility: null, performance: {} };

try {
  // 1. before consent
  const first = await openPage(browser, TARGET);
  if (first.error || !first.response) {
    add('LIVE-17', first.error || 'no response');
    throw new Error('stop');
  }
  const tp = thirdParty(first.requests, TARGET);
  const cookies = cookieRows(await first.context.cookies(), TARGET);
  const storage = await first.page.evaluate(() => { const k = []; try { for (let i = 0; i < localStorage.length; i++) k.push(localStorage.key(i)); } catch (e) {} return k; });
  report.beforeConsent = { thirdParties: tp, cookies, localStorage: storage, requests: first.requests.length };
  for (const t of tp) {
    if (t.cat === 'cmp') { add('LIVE-14', t.host); continue; }
    if (t.cat === 'payment') { add('LIVE-15', t.host); continue; }
    const id = t.cat === 'fonts' && !/google/i.test(t.label) ? 'TPR-02' : CAT_ID[t.cat];
    add(id, `${t.label} — ${t.host} (${t.count} request${t.count > 1 ? 's' : ''})`, t.cat === 'unknown' ? 'Find out what this is: if it is not strictly necessary, remove it or load it only after consent.' : undefined);
  }
  const badCookies = cookies.filter((c) => c.nonTechnical || !c.firstParty);
  if (badCookies.length) add('LIVE-02', badCookies.map((c) => `${c.name} (${c.domain})`).join(', '));
  if (url.protocol === 'https:') {
    const mixed = first.requests.filter((r) => r.url.startsWith('http://'));
    if (mixed.length) add('SEC-01', mixed.slice(0, 3).map((r) => r.url.slice(0, 80)).join(' · '));
  }

  // headers
  const h = first.response.headers();
  const HDR = ['strict-transport-security', 'content-security-policy', 'x-content-type-options', 'referrer-policy', 'permissions-policy'];
  report.headers = Object.fromEntries([...HDR, 'x-frame-options', 'x-powered-by', 'server'].map((k) => [k, h[k] || null]));
  const missing = HDR.filter((k) => !h[k] && !(k === 'strict-transport-security' && url.protocol !== 'https:'));
  if (!h['x-frame-options'] && !/frame-ancestors/i.test(h['content-security-policy'] || '')) missing.push('frame-ancestors / x-frame-options');
  if (missing.length) add('LIVE-08', missing.join(', '), isLocal ? 'Local dev servers rarely send headers: check the production URL too.' : undefined, isLocal ? 'P2' : undefined);
  if (h['x-powered-by']) add('LIVE-08', `x-powered-by: ${h['x-powered-by']}`, 'Remove technology fingerprinting headers.', 'P2');

  // rendered SEO
  const seo = await first.page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content || '',
    canonical: document.querySelector('link[rel="canonical"]')?.href || '',
    ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
    robots: document.querySelector('meta[name="robots"]')?.content || '',
    lang: document.documentElement.lang || '',
    h1: document.querySelectorAll('h1').length,
    lcp: window.__placetLCP || 0
  }));
  report.seo = seo;
  if (!seo.title.trim()) add('SEO-01');
  if (!seo.description.trim()) add('SEO-02');
  if (!seo.canonical) add('SEO-03');
  if (!seo.ogImage) add('SEO-04');
  if (/noindex/i.test(seo.robots) || /noindex/i.test(h['x-robots-tag'] || '')) add('SEO-13', seo.robots || h['x-robots-tag']);
  if (!seo.lang) add('A11Y-01');
  if (seo.h1 !== 1) add('A11Y-09', `${seo.h1} <h1>`);
  report.performance.lcpMs = Math.round(seo.lcp);
  if (seo.lcp > 2500) add('LIVE-12', `${(seo.lcp / 1000).toFixed(2)} s (lab, desktop)`, 'Lab value only: check real-user data in PageSpeed Insights / Search Console.');

  // 2. banner
  const banner = await first.page.evaluate(BANNER_PROBE);
  report.banner = banner;
  const trackingBefore = tp.filter((t) => TRACKING_CATS.has(t.cat));
  if (!banner.found) {
    if (trackingBefore.length || badCookies.length) add('LIVE-04', trackingBefore.map((t) => t.label).join(', ') || badCookies.map((c) => c.name).join(', '));
  } else {
    if (!banner.reject && !banner.close) add('LIVE-05', banner.text);
    if (banner.accept && banner.reject) {
      const a = banner.accept, r = banner.reject;
      const areaRatio = Math.min(a.w * a.h, r.w * r.h) / Math.max(a.w * a.h, r.w * r.h);
      const sameFont = Math.abs(parseFloat(a.fontSize) - parseFloat(r.fontSize)) <= 1 && Math.abs(Number(a.fontWeight) - Number(r.fontWeight)) < 200;
      const filled = (s) => !/rgba\(0, 0, 0, 0\)|transparent/.test(s.bg);
      const sameColour = a.bg === r.bg && a.color === r.color;
      if (areaRatio < 0.75 || !sameFont || filled(a) !== filled(r) || !sameColour) {
        add('LIVE-06', `Accept "${a.text}" ${a.w}×${a.h} ${a.fontSize} bg ${a.bg} · Reject "${r.text}" ${r.w}×${r.h} ${r.fontSize} bg ${r.bg}`,
          'Garante: commands of equal size, emphasis and colour. Unequal colour alone is enough to nudge users.', (areaRatio < 0.5 || filled(a) !== filled(r)) ? 'P0' : 'P1');
      }
    }
  }

  // mobile overflow
  const mob = await openPage(browser, TARGET, { width: 375, height: 800 });
  const overflow = await mob.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth).catch(() => 0);
  if (overflow > 2) add('LIVE-10', `${overflow}px wider than the viewport`);
  await mob.context.close();

  // accessibility
  if (!QUICK && axePath) {
    try {
      await first.page.addScriptTag({ path: axePath });
      const res = await first.page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
        return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, target: v.nodes[0]?.target?.join(' ') || '' }));
      });
      report.accessibility = res;
      for (const v of res) add('LIVE-11', `${v.id} (${v.impact}, ${v.nodes}×): ${v.help} — e.g. ${v.target}`.slice(0, 200), undefined, ['critical', 'serious'].includes(v.impact) ? 'P1' : 'P2');
    } catch (e) { report.accessibility = { error: e.message.split('\n')[0] }; }
  } else if (!axePath) report.accessibility = { skipped: 'axe-core not installed (npm i -D axe-core)' };

  // 3. reject
  if (!QUICK && banner.found && (banner.reject || banner.close)) {
    const before = first.requests.length;
    await clickProbe(first.page, banner.reject ? 'reject' : 'close');
    const after = first.requests.slice(before);
    const newTp = thirdParty(after, TARGET).filter((t) => TRACKING_CATS.has(t.cat));
    const ck = cookieRows(await first.context.cookies(), TARGET).filter((c) => c.nonTechnical);
    report.afterReject = { clicked: banner.reject ? 'reject' : 'close', newThirdParties: newTp, nonTechnicalCookies: ck };
    if (newTp.length || ck.length) add('LIVE-03', [...newTp.map((t) => `${t.label} (${t.host})`), ...ck.map((c) => `cookie ${c.name}`)].join(', '));
  }
  await first.context.close();

  // 4. accept (data map for the cookie policy)
  if (!QUICK && banner.found && banner.accept) {
    const acc = await openPage(browser, TARGET);
    await acc.page.evaluate(BANNER_PROBE);
    const before = acc.requests.length;
    await clickProbe(acc.page, 'accept');
    const afterTp = thirdParty(acc.requests.slice(before), TARGET);
    const ck = cookieRows(await acc.context.cookies(), TARGET);
    report.afterAccept = { thirdParties: afterTp, cookies: ck };
    if (afterTp.length) add('LIVE-16', afterTp.map((t) => `${t.label} (${t.host})`).join(', '), 'Each of these must appear in the cookie policy and privacy policy (provider, purpose, retention, transfer outside the EU).', 'P2');
    await acc.context.close();
  }

  // 5. endpoints
  const api = await pw.request.newContext({ ignoreHTTPSErrors: true });
  const status = async (u, opts = {}) => { try { const r = await api.get(u, { maxRedirects: 0, timeout: 15000, ...opts }); return { status: r.status(), location: r.headers().location || null, body: opts.body ? await r.text() : undefined }; } catch (e) { return { status: 0, error: e.message.split('\n')[0] }; } };
  const base = url.origin;
  report.endpoints.robots = await status(base + '/robots.txt', { maxRedirects: 3 });
  report.endpoints.sitemap = await status(base + '/sitemap.xml', { maxRedirects: 3 });
  report.endpoints.securityTxt = await status(base + '/.well-known/security.txt', { maxRedirects: 3 });
  report.endpoints.notFound = await status(base + '/placet-check-' + Date.now(), { maxRedirects: 3 });
  if (report.endpoints.robots.status !== 200) add('SEO-06', `status ${report.endpoints.robots.status}`);
  if (report.endpoints.sitemap.status !== 200) add('SEO-08', `status ${report.endpoints.sitemap.status}`, 'Fine if the sitemap lives at another URL declared in robots.txt (e.g. /sitemap-index.xml).');
  if (report.endpoints.securityTxt.status !== 200) add('SEC-05', `status ${report.endpoints.securityTxt.status}`);
  if (report.endpoints.notFound.status === 200) add('LIVE-09', 'random URL → 200');
  if (url.protocol === 'http:' && !isLocal) add('LIVE-13', TARGET);
  if (url.protocol === 'https:' && !isLocal) {
    const r = await status('http://' + url.host + url.pathname);
    report.endpoints.httpRedirect = r;
    if (!(r.status >= 300 && r.status < 400 && /^https:/i.test(r.location || ''))) add('LIVE-07', `http:// → ${r.status} ${r.location || ''}`);
  }
  await api.dispose();
} catch (e) {
  if (e.message !== 'stop') { console.error('placet: ' + e.message); }
} finally {
  await browser.close();
}

// ---------------------------------------------------------------- output
const order = { P0: 0, P1: 1, P2: 2 };
findings.sort((a, b) => order[a.severity] - order[b.severity] || a.id.localeCompare(b.id, 'en', { numeric: true }));
const counts = { P0: 0, P1: 0, P2: 0 };
for (const f of findings) counts[f.severity]++;
report.counts = counts;
report.findings = findings;

function md(r) {
  const L = ['# placet — live audit report', '', `- **URL:** ${r.url}`, `- **Date:** ${r.date.slice(0, 10)}`, '', `## Summary: **${counts.P0} P0** · **${counts.P1} P1** · **${counts.P2} P2**`, ''];
  for (const sev of ['P0', 'P1', 'P2']) {
    const list = findings.filter((f) => f.severity === sev);
    if (!list.length) continue;
    L.push(`## ${sev}`, '');
    for (const f of list) {
      L.push(`- **[${f.id}] ${f.title}**${f.evidence ? ` — ${f.evidence}` : ''}`);
      if (f.note) L.push(`  - ${f.note}`);
    }
    L.push('');
  }
  if (!findings.length) L.push('No issues found.', '');
  const b = r.beforeConsent || {};
  L.push('## Before any interaction', '');
  L.push(`- Requests: ${b.requests ?? 0} · third-party hosts: ${(b.thirdParties || []).length} · cookies: ${(b.cookies || []).length} · localStorage keys: ${(b.localStorage || []).join(', ') || 'none'}`);
  for (const t of b.thirdParties || []) L.push(`  - ${t.host} — ${t.label} [${t.cat}]`);
  for (const c of b.cookies || []) L.push(`  - cookie \`${c.name}\` (${c.domain}, ${c.days}${c.days === 'session' ? '' : ' days'})${c.nonTechnical ? ' ⚠ non-technical' : ''}`);
  if (r.banner) L.push('', `## Consent banner: ${r.banner.found ? 'found' : 'not found'}`, r.banner.found ? `- Accept: ${r.banner.accept ? `"${r.banner.accept.text}"` : '—'} · Reject: ${r.banner.reject ? `"${r.banner.reject.text}"` : '—'} · Close/X: ${r.banner.close ? 'yes' : '—'}` : '');
  if (r.afterReject) L.push('', `## After "${r.afterReject.clicked}"`, `- New tracking hosts: ${r.afterReject.newThirdParties.map((t) => t.host).join(', ') || 'none ✓'}`, `- Non-technical cookies: ${r.afterReject.nonTechnicalCookies.map((c) => c.name).join(', ') || 'none ✓'}`);
  if (r.afterAccept) {
    L.push('', '## After "Accept all": data map for the cookie policy', '');
    for (const t of r.afterAccept.thirdParties) L.push(`- ${t.host} — ${t.label} [${t.cat}]`);
    for (const c of r.afterAccept.cookies) L.push(`- cookie \`${c.name}\` (${c.domain}, ${c.days}${c.days === 'session' ? '' : ' days'})`);
  }
  if (r.headers && Object.keys(r.headers).length) {
    L.push('', '## Response headers', '');
    for (const [k, v] of Object.entries(r.headers)) L.push(`- ${k}: ${v ? '`' + String(v).slice(0, 100) + '`' : '—'}`);
  }
  if (r.accessibility && r.accessibility.skipped) L.push('', `_Accessibility: ${r.accessibility.skipped}_`);
  L.push('', '_This report is an aid, not legal advice or a guarantee of compliance. See DISCLAIMER.md._');
  return L.join('\n');
}
const out = AS_JSON ? JSON.stringify(report, null, 2) : md(report);
console.log(out);
if (OUT) fs.writeFileSync(OUT, out);
process.exit(counts.P0 && !NO_FAIL ? 2 : 0);
